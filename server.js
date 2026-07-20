const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

const app = express();
const port = 8089;

app.use(express.json());
app.use(express.static(__dirname));

const WORKSPACE_DIR = __dirname;

// Helper to get extension mappings
function getExt(filename) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.rs': return 'rust';
    case '.ts':
    case '.tsx': return 'typescript';
    case '.dart': return 'dart';
    case '.json': return 'json';
    case '.yaml':
    case '.yml': return 'yaml';
    case '.html': return 'html';
    case '.css': return 'css';
    case '.js': return 'javascript';
    case '.md': return 'markdown';
    default: return 'text';
  }
}

// 1. Recursive Directory listing API
app.get('/api/workspace/files', (req, res) => {
  const getDirectoryTree = (dirPath, relativeDir = '') => {
    const items = fs.readdirSync(dirPath);
    const tree = [];

    items.forEach(item => {
      // Exclude large/sensitive files
      if (item === 'node_modules' || item === '.git' || item === '.system_generated' || item === 'package-lock.json') {
        return;
      }

      const fullPath = path.join(dirPath, item);
      const relativePath = path.join(relativeDir, item);
      const stats = fs.statSync(fullPath);
      const id = relativePath.replace(/\\/g, '_').replace(/\//g, '_').replace(/\./g, '_');

      if (stats.isDirectory()) {
        tree.push({
          id,
          name: item,
          type: 'folder',
          path: relativePath,
          children: getDirectoryTree(fullPath, relativePath)
        });
      } else {
        tree.push({
          id,
          name: item,
          type: 'file',
          path: relativePath,
          ext: getExt(item)
        });
      }
    });

    // Sort folders first, then files alphabetically
    return tree.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  };

  try {
    const tree = getDirectoryTree(WORKSPACE_DIR);
    res.json({ name: path.basename(WORKSPACE_DIR), tree });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Read File API
app.get('/api/workspace/read', (req, res) => {
  const relPath = req.query.path;
  if (!relPath) return res.status(400).json({ error: 'Path is required' });

  const fullPath = path.join(WORKSPACE_DIR, relPath);
  
  // Guard against directory traversal
  if (!fullPath.startsWith(WORKSPACE_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    const content = fs.readFileSync(fullPath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Write File API
app.post('/api/workspace/write', (req, res) => {
  const { path: relPath, content } = req.body;
  if (!relPath) return res.status(400).json({ error: 'Path is required' });

  const fullPath = path.join(WORKSPACE_DIR, relPath);
  
  // Guard against directory traversal
  if (!fullPath.startsWith(WORKSPACE_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf-8');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Create File/Folder API
app.post('/api/workspace/create', (req, res) => {
  const { path: relPath, type } = req.body;
  if (!relPath) return res.status(400).json({ error: 'Path is required' });

  const fullPath = path.join(WORKSPACE_DIR, relPath);
  
  // Guard against directory traversal
  if (!fullPath.startsWith(WORKSPACE_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    if (type === 'folder') {
      fs.mkdirSync(fullPath, { recursive: true });
    } else {
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, '', 'utf-8');
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Delete File/Folder API
app.delete('/api/workspace/delete', (req, res) => {
  const { path: relPath } = req.body;
  if (!relPath) return res.status(400).json({ error: 'Path is required' });

  const fullPath = path.join(WORKSPACE_DIR, relPath);
  
  // Guard against directory traversal
  if (!fullPath.startsWith(WORKSPACE_DIR)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    if (fs.statSync(fullPath).isDirectory()) {
      fs.rmSync(fullPath, { recursive: true, force: true });
    } else {
      fs.unlinkSync(fullPath);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Git Status API
app.get('/api/git/status', (req, res) => {
  exec('git status --porcelain', { cwd: WORKSPACE_DIR }, (err, stdout, stderr) => {
    if (err) {
      return res.json({ isRepo: false, files: [] });
    }
    const lines = stdout.split('\n').filter(Boolean);
    const files = lines.map(line => {
      const code = line.slice(0, 2).trim();
      const filePath = line.slice(3).trim();
      let status = 'modified';
      let statusLetter = 'M';
      if (code === '??') {
        status = 'added';
        statusLetter = 'A';
      } else if (code === 'D') {
        status = 'deleted';
        statusLetter = 'D';
      } else if (code === 'A') {
        status = 'added';
        statusLetter = 'A';
      }
      return { path: filePath, status, code: statusLetter };
    });
    res.json({ isRepo: true, files });
  });
});

// Git Commit API
app.post('/api/git/commit', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Commit message is required' });
  const command = `git add . && git commit -m "${message.replace(/"/g, '\\"')}"`;
  exec(command, { cwd: WORKSPACE_DIR }, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, output: stdout });
  });
});

// Settings API
app.get('/api/settings', (req, res) => {
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  if (fs.existsSync(settingsPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      res.json({
        provider: data.provider || 'mock',
        hasKey: !!data.apiKey
      });
      return;
    } catch (e) {}
  }
  res.json({ provider: 'mock', hasKey: false });
});

app.post('/api/settings', (req, res) => {
  const { provider, apiKey } = req.body;
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  
  let currentSettings = {};
  if (fs.existsSync(settingsPath)) {
    try {
      currentSettings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    } catch (e) {}
  }

  currentSettings.provider = provider || 'mock';

  if (apiKey !== undefined && apiKey !== '') {
    currentSettings.apiKey = apiKey;
  } else if (provider === 'mock') {
    currentSettings.apiKey = '';
  }

  try {
    fs.writeFileSync(settingsPath, JSON.stringify(currentSettings, null, 2), 'utf-8');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. AI Chat Router API
app.post('/api/ai/chat', async (req, res) => {
  const { message, activeFileContent, activeFileName } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  // Load Settings
  let settings = { provider: 'mock', apiKey: '' };
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  if (fs.existsSync(settingsPath)) {
    try {
      settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    } catch (e) {}
  }

  // Route 1: Google Gemini Integration
  if (settings.provider === 'gemini' && settings.apiKey) {
    try {
      const systemInstruction = `You are the Nexus IDE Engineering Partner. You are a senior software engineer.
Analyze the user's project codebase and coordinate appropriate subtasks.
If the user asks to explain code, provide a high-level explanation and suggest improvements.
If the user asks to refactor, return the optimized code.
${activeFileName ? `Active file name: ${activeFileName}\nActive file content:\n\`\`\`\n${activeFileContent}\n\`\`\`` : ''}`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${systemInstruction}\n\nUser Prompt: ${message}`
            }]
          }]
        })
      });

      const data = await response.json();
      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        return res.json({ reply: data.candidates[0].content.parts[0].text });
      } else {
        console.error('Gemini API Error:', data);
        return res.json({ reply: `Gemini API returned an unexpected structure: ${data.error ? data.error.message : 'Unknown response error'}` });
      }
    } catch (err) {
      console.error('Gemini Fetch Error:', err);
      return res.status(500).json({ error: `Gemini API call failed: ${err.message}` });
    }
  }

  // Route 2: OpenAI Integration
  if (settings.provider === 'openai' && settings.apiKey) {
    try {
      const systemInstruction = `You are the Nexus IDE Engineering Partner. You are a senior software engineer.
${activeFileName ? `Active file name: ${activeFileName}\nActive file content:\n\`\`\`\n${activeFileContent}\n\`\`\`` : ''}`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: message }
          ]
        })
      });

      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message) {
        return res.json({ reply: data.choices[0].message.content });
      } else {
        console.error('OpenAI API Error:', data);
        return res.json({ reply: `OpenAI API returned an unexpected structure: ${data.error ? data.error.message : 'Unknown response error'}` });
      }
    } catch (err) {
      console.error('OpenAI Fetch Error:', err);
      return res.status(500).json({ error: `OpenAI API call failed: ${err.message}` });
    }
  }

  // Default Mock Fallback
  const q = message.toLowerCase();
  let reply = '';
  
  if (q.includes('explain') || q.includes('what does')) {
    reply = `I have inspected the active workspace buffers. The source files configure a local Node.js environment with websocket bridges for interactive bash control. 
    
**Key Observations**:
1. \`server.js\` initiates Express routing and coordinates basic file-system bindings using native IO.
2. The WebSocket pipeline handles standard streams.
3. The front-end leverages Monaco Editor via require configurations.

Let me know if you would like me to optimize any file operations or handle environment configurations!`;
  } else if (q.includes('refactor') || q.includes('optimize')) {
    reply = "I will coordinate with the Backend and QA agents to optimize file traversal operations. I am initiating an execution pipeline.";
  } else {
    reply = `I've registered your query: "${message}". I am monitoring file system changes in real time and can coordinate specialized agents. Let me know if you want to run builds or check Git logs!`;
  }

  res.json({ reply });
});

// ═══════════════════════════════════════════════════════
// PHASE 12 — Enterprise Release
// ═══════════════════════════════════════════════════════

const ENTERPRISE_FILE = path.join(WORKSPACE_DIR, '.nexus_enterprise.json');

function loadEnterprise() {
  if (fs.existsSync(ENTERPRISE_FILE)) {
    try { return JSON.parse(fs.readFileSync(ENTERPRISE_FILE, 'utf-8')); } catch {}
  }
  return {
    license: null, licenseType: 'community', licensedTo: null, expiresAt: null,
    team: [], policies: { aiEnabled: true, telemetryEnabled: false, maxFileSize: 10, allowedExtensions: [] },
    analytics: { enabled: false, events: [] },
    cicd: { pipelines: [] },
    support: { tier: 'community', ticketCount: 0 }
  };
}

function saveEnterprise(data) {
  try { fs.writeFileSync(ENTERPRISE_FILE, JSON.stringify(data, null, 2)); } catch {}
}

// ── License Management ──────────────────────────────────
app.get('/api/enterprise/license', (req, res) => {
  const e = loadEnterprise();
  res.json({
    valid: !!e.license,
    licenseType: e.licenseType || 'community',
    licensedTo: e.licensedTo || null,
    expiresAt: e.expiresAt || null,
    features: {
      maxTeamMembers: e.licenseType === 'enterprise' ? 999 : e.licenseType === 'pro' ? 10 : 1,
      cicdIntegrations: e.licenseType !== 'community',
      advancedAnalytics: e.licenseType === 'enterprise',
      prioritySupport: e.licenseType !== 'community',
      customPolicies: e.licenseType === 'enterprise'
    }
  });
});

app.post('/api/enterprise/license/activate', (req, res) => {
  const { key, email } = req.body;
  if (!key) return res.status(400).json({ error: 'License key required' });

  // Validate key format: NEXUS-{TIER}-{16 chars}
  const match = key.match(/^NEXUS-(PRO|ENT|TEAM)-([A-Z0-9]{16})$/i);
  if (!match) return res.status(400).json({ error: 'Invalid license key format' });

  const tier = match[1].toLowerCase() === 'ent' ? 'enterprise'
             : match[1].toLowerCase() === 'team' ? 'team' : 'pro';

  const e = loadEnterprise();
  e.license = key;
  e.licenseType = tier;
  e.licensedTo = email || 'Unknown';
  e.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(); // 1 year
  saveEnterprise(e);
  res.json({ success: true, tier, licensedTo: e.licensedTo, expiresAt: e.expiresAt });
});

app.delete('/api/enterprise/license', (req, res) => {
  const e = loadEnterprise();
  e.license = null; e.licenseType = 'community'; e.licensedTo = null; e.expiresAt = null;
  saveEnterprise(e);
  res.json({ success: true });
});

// ── Team Management ─────────────────────────────────────
app.get('/api/enterprise/team', (req, res) => {
  const e = loadEnterprise();
  res.json({ members: e.team || [] });
});

app.post('/api/enterprise/team/invite', (req, res) => {
  const { email, role = 'developer', name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const e = loadEnterprise();
  if (!e.team) e.team = [];
  if (e.team.find(m => m.email === email)) return res.status(409).json({ error: 'Member already exists' });
  const member = {
    id: Date.now().toString(36),
    email, name: name || email.split('@')[0], role,
    status: 'invited', invitedAt: new Date().toISOString(), lastActive: null
  };
  e.team.push(member);
  saveEnterprise(e);
  res.json({ success: true, member });
});

app.patch('/api/enterprise/team/:id', (req, res) => {
  const { role, status } = req.body;
  const e = loadEnterprise();
  const member = e.team.find(m => m.id === req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found' });
  if (role)   member.role   = role;
  if (status) member.status = status;
  saveEnterprise(e);
  res.json({ success: true, member });
});

app.delete('/api/enterprise/team/:id', (req, res) => {
  const e = loadEnterprise();
  e.team = (e.team || []).filter(m => m.id !== req.params.id);
  saveEnterprise(e);
  res.json({ success: true });
});

// ── Enterprise Policies ──────────────────────────────────
app.get('/api/enterprise/policies', (req, res) => {
  const e = loadEnterprise();
  res.json(e.policies || {});
});

app.put('/api/enterprise/policies', (req, res) => {
  const e = loadEnterprise();
  e.policies = { ...e.policies, ...req.body };
  saveEnterprise(e);
  res.json({ success: true, policies: e.policies });
});

// ── CI/CD Integrations ───────────────────────────────────
const CICD_PROVIDERS = ['github-actions', 'gitlab-ci', 'jenkins', 'circleci', 'azure-pipelines', 'bitbucket-pipelines'];

app.get('/api/enterprise/cicd', (req, res) => {
  const e = loadEnterprise();
  res.json({ pipelines: e.cicd?.pipelines || [], providers: CICD_PROVIDERS });
});

app.post('/api/enterprise/cicd/pipeline', (req, res) => {
  const { name, provider, triggerUrl, token, branch = 'main' } = req.body;
  if (!name || !provider) return res.status(400).json({ error: 'Name and provider required' });
  const e = loadEnterprise();
  if (!e.cicd) e.cicd = { pipelines: [] };
  const pipeline = {
    id: Date.now().toString(36), name, provider, triggerUrl, branch,
    hasToken: !!token, lastRun: null, status: 'idle', createdAt: new Date().toISOString()
  };
  if (token) pipeline._token = token;
  e.cicd.pipelines.push(pipeline);
  saveEnterprise(e);
  res.json({ success: true, pipeline: { ...pipeline, _token: undefined } });
});

app.post('/api/enterprise/cicd/pipeline/:id/trigger', async (req, res) => {
  const e = loadEnterprise();
  const pipeline = e.cicd?.pipelines?.find(p => p.id === req.params.id);
  if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });

  pipeline.lastRun = new Date().toISOString();
  pipeline.status = 'running';
  saveEnterprise(e);

  if (pipeline.triggerUrl && pipeline._token) {
    try {
      const r = await fetch(pipeline.triggerUrl, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${pipeline._token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: pipeline.branch })
      });
      pipeline.status = r.ok ? 'triggered' : 'failed';
    } catch { pipeline.status = 'failed'; }
  } else {
    pipeline.status = 'simulated';
  }
  saveEnterprise(e);
  res.json({ success: true, pipelineId: pipeline.id, status: pipeline.status });
});

app.delete('/api/enterprise/cicd/pipeline/:id', (req, res) => {
  const e = loadEnterprise();
  if (e.cicd) e.cicd.pipelines = e.cicd.pipelines.filter(p => p.id !== req.params.id);
  saveEnterprise(e);
  res.json({ success: true });
});

// ── Analytics (Opt-in) ────────────────────────────────────
app.get('/api/enterprise/analytics', (req, res) => {
  const e = loadEnterprise();
  res.json({
    enabled: e.analytics?.enabled || false,
    summary: {
      totalEvents: e.analytics?.events?.length || 0,
      filesOpened: (e.analytics?.events || []).filter(ev => ev.type === 'file_open').length,
      aiQueries:   (e.analytics?.events || []).filter(ev => ev.type === 'ai_query').length,
      commits:     (e.analytics?.events || []).filter(ev => ev.type === 'git_commit').length,
      sessions:    (e.analytics?.events || []).filter(ev => ev.type === 'session_start').length
    }
  });
});

app.post('/api/enterprise/analytics/toggle', (req, res) => {
  const { enabled } = req.body;
  const e = loadEnterprise();
  if (!e.analytics) e.analytics = { enabled: false, events: [] };
  e.analytics.enabled = !!enabled;
  saveEnterprise(e);
  res.json({ success: true, enabled: e.analytics.enabled });
});

app.post('/api/enterprise/analytics/event', (req, res) => {
  const e = loadEnterprise();
  if (!e.analytics?.enabled) return res.json({ success: false, reason: 'analytics_disabled' });
  const event = { type: req.body.type || 'custom', meta: req.body.meta || {}, ts: Date.now() };
  if (!e.analytics.events) e.analytics.events = [];
  e.analytics.events.push(event);
  // Keep last 10,000 events
  if (e.analytics.events.length > 10000) e.analytics.events = e.analytics.events.slice(-10000);
  saveEnterprise(e);
  res.json({ success: true });
});

// ── System Monitoring ────────────────────────────────────
app.get('/api/enterprise/monitoring/health', (req, res) => {
  const memUsage = process.memoryUsage();
  const uptime   = process.uptime();
  res.json({
    status: 'healthy',
    uptime: Math.floor(uptime),
    uptimeHuman: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
    memory: {
      heapUsed:  Math.round(memUsage.heapUsed  / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      rss:       Math.round(memUsage.rss       / 1024 / 1024),
      external:  Math.round(memUsage.external  / 1024 / 1024)
    },
    node: process.version,
    platform: process.platform,
    pid: process.pid,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/enterprise/monitoring/processes', (req, res) => {
  exec('ps aux --sort=-%cpu 2>/dev/null | head -10 || ps aux | head -10', (err, stdout) => {
    const lines = stdout.trim().split('\n').slice(1).map(line => {
      const parts = line.trim().split(/\s+/);
      return { pid: parts[1], cpu: parts[2], mem: parts[3], command: parts.slice(10).join(' ').slice(0, 60) };
    });
    res.json({ processes: lines });
  });
});

// ── Public REST API Docs ──────────────────────────────────
app.get('/api/docs', (req, res) => {
  res.json({
    version: '1.0.0',
    title: 'Nexus IDE Public API',
    description: 'REST API for Nexus IDE — AI-Native Development Environment',
    baseUrl: `http://localhost:${port}`,
    endpoints: [
      { method: 'GET',    path: '/api/workspace/files',           description: 'List all workspace files' },
      { method: 'GET',    path: '/api/workspace/read?path=',      description: 'Read a file' },
      { method: 'POST',   path: '/api/workspace/write',           description: 'Write a file' },
      { method: 'POST',   path: '/api/workspace/create',          description: 'Create file or folder' },
      { method: 'DELETE', path: '/api/workspace/delete',          description: 'Delete file or folder' },
      { method: 'GET',    path: '/api/workspace/history',         description: 'Workspace history' },
      { method: 'POST',   path: '/api/workspace/switch',          description: 'Switch workspace' },
      { method: 'GET',    path: '/api/git/status',                description: 'Git status' },
      { method: 'POST',   path: '/api/git/commit',                description: 'Git commit' },
      { method: 'POST',   path: '/api/ai/chat',                   description: 'AI chat (Gemini/OpenAI/Mock)' },
      { method: 'POST',   path: '/api/ai/complete',               description: 'Inline code completion' },
      { method: 'GET',    path: '/api/plugins/list',              description: 'List installed plugins' },
      { method: 'POST',   path: '/api/plugins/install',           description: 'Install a plugin' },
      { method: 'DELETE', path: '/api/plugins/uninstall',         description: 'Uninstall a plugin' },
      { method: 'POST',   path: '/api/debug/run',                 description: 'Run a Node.js file' },
      { method: 'POST',   path: '/api/debug/start',               description: 'Start debugger' },
      { method: 'POST',   path: '/api/debug/stop',                description: 'Stop debugger' },
      { method: 'GET',    path: '/api/github/status',             description: 'GitHub connection status' },
      { method: 'GET',    path: '/api/github/repos',              description: 'List GitHub repos' },
      { method: 'POST',   path: '/api/github/push',               description: 'Push to GitHub' },
      { method: 'POST',   path: '/api/github/clone',              description: 'Clone a repo' },
      { method: 'GET',    path: '/api/enterprise/license',        description: 'License information' },
      { method: 'POST',   path: '/api/enterprise/license/activate', description: 'Activate license key' },
      { method: 'GET',    path: '/api/enterprise/team',           description: 'Team members' },
      { method: 'POST',   path: '/api/enterprise/team/invite',    description: 'Invite team member' },
      { method: 'GET',    path: '/api/enterprise/policies',       description: 'Enterprise policies' },
      { method: 'PUT',    path: '/api/enterprise/policies',       description: 'Update policies' },
      { method: 'GET',    path: '/api/enterprise/cicd',           description: 'CI/CD pipelines' },
      { method: 'POST',   path: '/api/enterprise/cicd/pipeline',  description: 'Add pipeline' },
      { method: 'GET',    path: '/api/enterprise/analytics',      description: 'Analytics summary' },
      { method: 'GET',    path: '/api/enterprise/monitoring/health', description: 'System health' },
      { method: 'GET',    path: '/api/docs',                      description: 'This API documentation' },
      { method: 'WS',     path: '/api/terminal',                  description: 'Interactive bash terminal' },
      { method: 'WS',     path: '/api/collab?room=&user=',        description: 'Real-time collaboration' }
    ]
  });
});

// ── Support & Status ──────────────────────────────────────
app.get('/api/enterprise/support', (req, res) => {
  const e = loadEnterprise();
  res.json({
    tier: e.licenseType === 'enterprise' ? 'priority-24/7'
        : e.licenseType === 'pro' ? 'business-hours'
        : 'community',
    channels: {
      docs:      'https://docs.nexuside.dev',
      community: 'https://github.com/nexus-ide/discussions',
      email:     e.licenseType !== 'community' ? 'enterprise@nexuside.dev' : null,
      slack:     e.licenseType === 'enterprise' ? 'nexuside-enterprise.slack.com' : null
    },
    sla: e.licenseType === 'enterprise' ? '4h response' : e.licenseType === 'pro' ? '24h response' : 'best-effort'
  });
});


// ─────────────────────────────────────────────────
app.post('/api/ai/complete', async (req, res) => {
  const { prefix, suffix, language } = req.body;
  if (!prefix) return res.json({ completion: '' });

  let settings = { provider: 'mock', apiKey: '' };
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  if (fs.existsSync(settingsPath)) {
    try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8')); } catch (e) {}
  }

  const prompt = `You are an expert code completion engine. Complete the following ${language || 'code'} snippet. Return ONLY the completion text, no explanations, no markdown fences.\n\nCode before cursor:\n${prefix.slice(-500)}\n\nCode after cursor:\n${(suffix || '').slice(0, 200)}\n\nCompletion:`;

  if (settings.provider === 'gemini' && settings.apiKey) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 120, temperature: 0.2 } })
      });
      const d = await r.json();
      const completion = d.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return res.json({ completion: completion.trim() });
    } catch (e) { return res.json({ completion: '' }); }
  }
  if (settings.provider === 'openai' && settings.apiKey) {
    try {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${settings.apiKey}` },
        body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 120, temperature: 0.2 })
      });
      const d = await r.json();
      const completion = d.choices?.[0]?.message?.content || '';
      return res.json({ completion: completion.trim() });
    } catch (e) { return res.json({ completion: '' }); }
  }
  res.json({ completion: '' });
});

// ─────────────────────────────────────────────────
// PHASE 6 — Plugin / Extension SDK
// ─────────────────────────────────────────────────
const PLUGINS_DIR = path.join(WORKSPACE_DIR, 'plugins');
if (!fs.existsSync(PLUGINS_DIR)) fs.mkdirSync(PLUGINS_DIR, { recursive: true });

app.get('/api/plugins/list', (req, res) => {
  try {
    const dirs = fs.readdirSync(PLUGINS_DIR).filter(d => {
      try { return fs.statSync(path.join(PLUGINS_DIR, d)).isDirectory(); } catch { return false; }
    });
    const plugins = dirs.map(d => {
      const manifestPath = path.join(PLUGINS_DIR, d, 'manifest.json');
      if (fs.existsSync(manifestPath)) {
        try { return { ...JSON.parse(fs.readFileSync(manifestPath, 'utf-8')), installed: true, id: d }; } catch {}
      }
      return { id: d, name: d, version: '0.0.1', description: 'No manifest found.', installed: true };
    });
    res.json({ plugins });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/plugins/install', (req, res) => {
  const { id, name, description, version, entryPoint } = req.body;
  if (!id) return res.status(400).json({ error: 'Plugin ID required' });
  const pluginDir = path.join(PLUGINS_DIR, id);
  try {
    fs.mkdirSync(pluginDir, { recursive: true });
    const manifest = { id, name: name || id, version: version || '1.0.0', description: description || '', entryPoint: entryPoint || 'index.js' };
    fs.writeFileSync(path.join(pluginDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    if (entryPoint) {
      fs.writeFileSync(path.join(pluginDir, 'index.js'), `// ${name} Plugin\nconsole.log('[Nexus Plugin] ${name} loaded.');\n`);
    }
    res.json({ success: true, plugin: manifest });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/plugins/uninstall', (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'Plugin ID required' });
  const pluginDir = path.join(PLUGINS_DIR, id);
  try {
    fs.rmSync(pluginDir, { recursive: true, force: true });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─────────────────────────────────────────────────
// PHASE 7 — Integrated Debugger (Node.js inspect)
// ─────────────────────────────────────────────────
let debugProcess = null;

app.post('/api/debug/start', (req, res) => {
  const { file } = req.body;
  if (!file) return res.status(400).json({ error: 'File required' });
  const fullPath = path.join(WORKSPACE_DIR, file);
  if (debugProcess) { debugProcess.kill(); debugProcess = null; }
  debugProcess = spawn('node', ['--inspect-brk=9229', fullPath], { cwd: WORKSPACE_DIR });
  let output = '';
  debugProcess.stdout.on('data', d => { output += d.toString(); });
  debugProcess.stderr.on('data', d => { output += d.toString(); });
  debugProcess.on('close', code => { debugProcess = null; });
  setTimeout(() => res.json({ success: true, pid: debugProcess?.pid, output }), 500);
});

app.post('/api/debug/stop', (req, res) => {
  if (debugProcess) { debugProcess.kill(); debugProcess = null; }
  res.json({ success: true });
});

app.get('/api/debug/status', (req, res) => {
  res.json({ running: !!debugProcess, pid: debugProcess?.pid || null });
});

app.post('/api/debug/run', (req, res) => {
  const { file } = req.body;
  if (!file) return res.status(400).json({ error: 'File required' });
  const fullPath = path.join(WORKSPACE_DIR, file);
  exec(`node "${fullPath}"`, { cwd: WORKSPACE_DIR, timeout: 15000 }, (err, stdout, stderr) => {
    res.json({ stdout: stdout || '', stderr: stderr || '', exitCode: err ? err.code : 0 });
  });
});

// ─────────────────────────────────────────────────
// PHASE 8 — Multi-Project Workspace Manager
// ─────────────────────────────────────────────────
let currentWorkspaceDir = WORKSPACE_DIR;
const workspaceHistoryPath = path.join(WORKSPACE_DIR, '.nexus_workspaces.json');

function loadWorkspaceHistory() {
  if (fs.existsSync(workspaceHistoryPath)) {
    try { return JSON.parse(fs.readFileSync(workspaceHistoryPath, 'utf-8')); } catch {}
  }
  return [{ path: WORKSPACE_DIR, name: path.basename(WORKSPACE_DIR), lastOpened: new Date().toISOString() }];
}

function saveWorkspaceHistory(history) {
  try { fs.writeFileSync(workspaceHistoryPath, JSON.stringify(history, null, 2)); } catch {}
}

app.get('/api/workspace/history', (req, res) => {
  res.json({ history: loadWorkspaceHistory(), current: currentWorkspaceDir });
});

app.post('/api/workspace/switch', (req, res) => {
  const { workspacePath } = req.body;
  if (!workspacePath) return res.status(400).json({ error: 'Workspace path required' });
  if (!fs.existsSync(workspacePath)) return res.status(404).json({ error: 'Path does not exist' });
  currentWorkspaceDir = workspacePath;
  const history = loadWorkspaceHistory();
  const existing = history.findIndex(w => w.path === workspacePath);
  const entry = { path: workspacePath, name: path.basename(workspacePath), lastOpened: new Date().toISOString() };
  if (existing >= 0) history[existing] = entry; else history.unshift(entry);
  saveWorkspaceHistory(history.slice(0, 10));
  res.json({ success: true, name: path.basename(workspacePath), path: workspacePath });
});

app.post('/api/workspace/add', (req, res) => {
  const { workspacePath } = req.body;
  if (!workspacePath || !fs.existsSync(workspacePath)) return res.status(400).json({ error: 'Invalid path' });
  const history = loadWorkspaceHistory();
  if (!history.find(w => w.path === workspacePath)) {
    history.unshift({ path: workspacePath, name: path.basename(workspacePath), lastOpened: new Date().toISOString() });
    saveWorkspaceHistory(history.slice(0, 10));
  }
  res.json({ success: true });
});

// ─────────────────────────────────────────────────
// PHASE 9 — GitHub Cloud Sync Integration
// ─────────────────────────────────────────────────
app.get('/api/github/status', (req, res) => {
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  let githubToken = null;
  if (fs.existsSync(settingsPath)) {
    try { githubToken = JSON.parse(fs.readFileSync(settingsPath, 'utf-8')).githubToken; } catch {}
  }
  if (!githubToken) return res.json({ connected: false });
  res.json({ connected: true });
});

app.post('/api/github/token', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'Token required' });
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  let settings = {};
  if (fs.existsSync(settingsPath)) {
    try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8')); } catch {}
  }
  settings.githubToken = token;
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  res.json({ success: true });
});

app.get('/api/github/repos', async (req, res) => {
  const settingsPath = path.join(WORKSPACE_DIR, 'settings.json');
  let token = null;
  if (fs.existsSync(settingsPath)) {
    try { token = JSON.parse(fs.readFileSync(settingsPath, 'utf-8')).githubToken; } catch {}
  }
  if (!token) return res.status(401).json({ error: 'GitHub token not configured' });
  try {
    const r = await fetch('https://api.github.com/user/repos?per_page=20&sort=updated', {
      headers: { Authorization: `token ${token}`, 'User-Agent': 'NexusIDE/1.0' }
    });
    const repos = await r.json();
    if (repos.message) return res.status(401).json({ error: repos.message });
    res.json({ repos: repos.map(r => ({ name: r.name, fullName: r.full_name, url: r.clone_url, private: r.private, updatedAt: r.updated_at })) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/github/push', (req, res) => {
  const { remote = 'origin', branch = 'main', message = 'Nexus IDE commit' } = req.body;
  const cmd = `git add . && git commit -m "${message.replace(/"/g, '\\"')}" 2>/dev/null; git push ${remote} ${branch}`;
  exec(cmd, { cwd: currentWorkspaceDir }, (err, stdout, stderr) => {
    if (err && !stdout.includes('branch')) return res.status(500).json({ error: stderr || err.message });
    res.json({ success: true, output: stdout + stderr });
  });
});

app.post('/api/github/clone', (req, res) => {
  const { url, targetDir } = req.body;
  if (!url) return res.status(400).json({ error: 'Repository URL required' });
  const cloneTarget = targetDir || path.join(WORKSPACE_DIR, path.basename(url, '.git'));
  exec(`git clone "${url}" "${cloneTarget}"`, { cwd: WORKSPACE_DIR, timeout: 60000 }, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ success: true, path: cloneTarget, name: path.basename(cloneTarget) });
  });
});

// ─────────────────────────────────────────────────
// Create HTTP + Multi-WebSocket Server (Terminal + Collaboration)
// ─────────────────────────────────────────────────
const server = http.createServer(app);

// Terminal WebSocket
const wss = new WebSocket.Server({ noServer: true });

// PHASE 10 — Real-time Collaboration WebSocket
const collab = new WebSocket.Server({ noServer: true });
const collabRooms = {}; // roomId -> Set of ws clients

server.on('upgrade', (req, socket, head) => {
  if (req.url === '/api/terminal') {
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
  } else if (req.url === '/api/collab') {
    collab.handleUpgrade(req, socket, head, ws => collab.emit('connection', ws, req));
  } else {
    socket.destroy();
  }
});

wss.on('connection', (ws) => {
  console.log('[Terminal WebSocket] Client connected.');
  const shell = spawn('bash', ['-i'], {
    cwd: currentWorkspaceDir,
    env: { ...process.env, TERM: 'xterm-256color' }
  });
  shell.stdout.on('data', d => ws.send(JSON.stringify({ type: 'output', data: d.toString() })));
  shell.stderr.on('data', d => ws.send(JSON.stringify({ type: 'output', data: d.toString() })));
  shell.on('close', code => {
    ws.send(JSON.stringify({ type: 'output', data: `\r\n[Shell exited with code ${code}]\r\n` }));
    try { ws.close(); } catch {}
  });
  ws.on('message', message => {
    try {
      const payload = JSON.parse(message);
      if (payload.type === 'input') shell.stdin.write(payload.data);
    } catch {}
  });
  ws.on('close', () => { console.log('[Terminal] Disconnected.'); shell.kill(); });
});

collab.on('connection', (ws, req) => {
  const params = new URLSearchParams(req.url.split('?')[1] || '');
  const room = params.get('room') || 'default';
  const user = params.get('user') || `User-${Math.floor(Math.random() * 1000)}`;
  ws.nexusRoom = room;
  ws.nexusUser = user;

  if (!collabRooms[room]) collabRooms[room] = new Set();
  collabRooms[room].add(ws);
  console.log(`[Collab] ${user} joined room: ${room}`);

  // Broadcast join event to all in room
  const joinMsg = JSON.stringify({ type: 'user_join', user, room, users: [...collabRooms[room]].map(c => c.nexusUser) });
  collabRooms[room].forEach(client => { if (client !== ws && client.readyState === 1) client.send(joinMsg); });

  ws.on('message', raw => {
    try {
      const msg = JSON.parse(raw);
      msg.user = user;
      msg.timestamp = Date.now();
      const broadcast = JSON.stringify(msg);
      // Broadcast to all peers in the same room
      collabRooms[room].forEach(client => { if (client !== ws && client.readyState === 1) client.send(broadcast); });
    } catch {}
  });

  ws.on('close', () => {
    if (collabRooms[room]) {
      collabRooms[room].delete(ws);
      const leaveMsg = JSON.stringify({ type: 'user_leave', user, room });
      collabRooms[room].forEach(client => { if (client.readyState === 1) client.send(leaveMsg); });
      if (collabRooms[room].size === 0) delete collabRooms[room];
    }
  });
});


// ═══════════════════════════════════════════════════════
// PHASE 13 — AI Engineering Partner (Memory + Context)
// ═══════════════════════════════════════════════════════
const AI_MEMORY_FILE = path.join(WORKSPACE_DIR, '.nexus_memory.json');

function loadMemory() {
  if (fs.existsSync(AI_MEMORY_FILE)) {
    try { return JSON.parse(fs.readFileSync(AI_MEMORY_FILE, 'utf-8')); } catch {}
  }
  return { preferences: {}, conventions: [], conversations: [], projectKnowledge: [], commands: [] };
}

function saveMemory(m) {
  try { fs.writeFileSync(AI_MEMORY_FILE, JSON.stringify(m, null, 2)); } catch {}
}

app.get('/api/ai/memory', (req, res) => res.json(loadMemory()));

app.post('/api/ai/memory', (req, res) => {
  const { type, key, value } = req.body;
  const m = loadMemory();
  if (type === 'preference')   { m.preferences[key] = value; }
  else if (type === 'convention') { if (!m.conventions.includes(value)) m.conventions.push(value); }
  else if (type === 'knowledge')  { m.projectKnowledge.unshift({ text: value, ts: Date.now() }); m.projectKnowledge = m.projectKnowledge.slice(0, 100); }
  else if (type === 'command')    { m.commands.unshift(key); m.commands = [...new Set(m.commands)].slice(0, 50); }
  saveMemory(m);
  res.json({ success: true });
});

app.delete('/api/ai/memory', (req, res) => {
  saveMemory({ preferences: {}, conventions: [], conversations: [], projectKnowledge: [], commands: [] });
  res.json({ success: true });
});

app.get('/api/ai/context', (req, res) => {
  const memory = loadMemory();
  // Count workspace files
  let fileCount = 0, totalSize = 0;
  const scanDir = (dir) => {
    try {
      fs.readdirSync(dir).forEach(f => {
        if (['node_modules','.git','plugins'].includes(f)) return;
        const fp = path.join(dir, f);
        try {
          const st = fs.statSync(fp);
          if (st.isDirectory()) scanDir(fp);
          else { fileCount++; totalSize += st.size; }
        } catch {}
      });
    } catch {}
  };
  scanDir(currentWorkspaceDir || WORKSPACE_DIR);

  res.json({
    workspace: {
      path: currentWorkspaceDir || WORKSPACE_DIR,
      name: path.basename(currentWorkspaceDir || WORKSPACE_DIR),
      fileCount, totalSizeMB: Math.round(totalSize / 1024 / 1024 * 10) / 10
    },
    memory: {
      preferences: Object.keys(memory.preferences).length,
      conventions: memory.conventions.length,
      knowledgeItems: memory.projectKnowledge.length,
      recentCommands: memory.commands.slice(0, 5)
    },
    runtime: { node: process.version, uptime: Math.floor(process.uptime()), pid: process.pid }
  });
});

// Store conversations in memory
app.post('/api/ai/memory/conversation', (req, res) => {
  const { role, content } = req.body;
  const m = loadMemory();
  if (!m.conversations) m.conversations = [];
  m.conversations.unshift({ role, content: content?.slice(0, 500), ts: Date.now() });
  m.conversations = m.conversations.slice(0, 50);
  saveMemory(m);
  res.json({ success: true });
});

// ═══════════════════════════════════════════════════════
// PHASE 14 — Multi-Agent AI System
// ═══════════════════════════════════════════════════════
const AGENTS = {
  architect:     { name: 'Principal Architect',    focus: 'System design, architecture, scalability, microservices, API structure' },
  frontend:      { name: 'Frontend Engineer',       focus: 'React, Vue, Flutter, UI/UX, CSS, accessibility, performance' },
  backend:       { name: 'Backend Engineer',        focus: 'Node.js, Express, APIs, databases, authentication, server logic' },
  mobile:        { name: 'Mobile Engineer',         focus: 'Flutter, React Native, Android, iOS, mobile performance' },
  database:      { name: 'Database Engineer',       focus: 'PostgreSQL, MySQL, MongoDB, Redis, query optimization, migrations' },
  devops:        { name: 'DevOps Engineer',         focus: 'Docker, Kubernetes, CI/CD, cloud deployment, infrastructure, automation' },
  security:      { name: 'Security Engineer',       focus: 'Penetration analysis, secure coding, vulnerability scanning, secrets' },
  qa:            { name: 'QA Engineer',             focus: 'Unit tests, integration tests, performance tests, test strategies' },
  documentation: { name: 'Documentation Engineer', focus: 'API docs, architecture docs, user manuals, release notes' },
  ai:            { name: 'AI Engineer',             focus: 'AI model integration, prompt engineering, LLM workflows, embeddings' },
  orchestrator:  { name: 'Master Orchestrator',    focus: 'Coordinate all agents, assign tasks, resolve conflicts, merge solutions' }
};

app.get('/api/agents/list', (req, res) => {
  res.json({ agents: Object.entries(AGENTS).map(([id, a]) => ({ id, ...a })) });
});

app.post('/api/agents/dispatch', async (req, res) => {
  const { agentId, task, fileContent, fileName } = req.body;
  if (!agentId || !task) return res.status(400).json({ error: 'agentId and task required' });
  const agent = AGENTS[agentId];
  if (!agent) return res.status(404).json({ error: 'Unknown agent' });

  let settings = { provider: 'mock', apiKey: '' };
  const sp = path.join(WORKSPACE_DIR, 'settings.json');
  if (fs.existsSync(sp)) { try { settings = JSON.parse(fs.readFileSync(sp, 'utf-8')); } catch {} }

  const memory = loadMemory();
  const memCtx = memory.conventions.length
    ? `\nProject conventions:\n${memory.conventions.slice(0, 5).map(c => `- ${c}`).join('\n')}`
    : '';

  const systemPrompt = `You are the ${agent.name} in the Nexus IDE Multi-Agent System.
Your specialization: ${agent.focus}
${fileContent ? `\nActive file: ${fileName}\n\`\`\`\n${fileContent.slice(0, 2000)}\n\`\`\`` : ''}${memCtx}

Respond as this specific engineering expert. Be precise, actionable, and focused on your domain.`;

  if ((settings.provider === 'gemini' || settings.provider === 'openai') && settings.apiKey) {
    try {
      let reply = '';
      if (settings.provider === 'gemini') {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.apiKey}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `${systemPrompt}\n\nTask: ${task}` }] }] })
        });
        const d = await r.json();
        reply = d.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini';
      } else {
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${settings.apiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: task }] })
        });
        const d = await r.json();
        reply = d.choices?.[0]?.message?.content || 'No response from OpenAI';
      }
      return res.json({ agent: agent.name, agentId, reply });
    } catch (err) { return res.status(500).json({ error: err.message }); }
  }

  // Mock fallback
  res.json({
    agent: agent.name, agentId,
    reply: `[${agent.name}] Analyzing your task: "${task}"\n\nAs the ${agent.name}, I specialize in ${agent.focus}. Connect a Gemini or OpenAI API key in Settings to get real AI-powered responses from this agent.`
  });
});

app.post('/api/agents/orchestrate', async (req, res) => {
  const { task, fileContent, fileName } = req.body;
  if (!task) return res.status(400).json({ error: 'task required' });

  // Simple keyword-based routing
  const t = task.toLowerCase();
  let selectedAgents = [];
  if (t.includes('design') || t.includes('architect') || t.includes('structure')) selectedAgents.push('architect');
  if (t.includes('frontend') || t.includes('ui') || t.includes('react') || t.includes('css')) selectedAgents.push('frontend');
  if (t.includes('backend') || t.includes('api') || t.includes('server') || t.includes('node')) selectedAgents.push('backend');
  if (t.includes('test') || t.includes('spec') || t.includes('unit')) selectedAgents.push('qa');
  if (t.includes('docker') || t.includes('deploy') || t.includes('ci') || t.includes('pipeline')) selectedAgents.push('devops');
  if (t.includes('security') || t.includes('auth') || t.includes('vuln')) selectedAgents.push('security');
  if (t.includes('database') || t.includes('sql') || t.includes('query')) selectedAgents.push('database');
  if (t.includes('document') || t.includes('readme') || t.includes('doc')) selectedAgents.push('documentation');
  if (!selectedAgents.length) selectedAgents = ['architect', 'backend'];

  res.json({ task, assignedAgents: selectedAgents.map(id => ({ id, name: AGENTS[id].name, focus: AGENTS[id].focus })) });
});

// ═══════════════════════════════════════════════════════
// PHASE 15 — Plugin SDK & Marketplace (Full)
// ═══════════════════════════════════════════════════════
const MARKETPLACE_CATALOG = [
  { id: 'rust-analyzer',    name: 'Rust Analyzer',       category: 'language', description: 'Full Rust language support with LSP', version: '2.4.1', author: 'rust-lang', stars: 4.9, downloads: '12M' },
  { id: 'python-intellisense', name: 'Python IntelliSense', category: 'language', description: 'Rich Python support with Pylance', version: '2023.4.0', author: 'Microsoft', stars: 4.8, downloads: '45M' },
  { id: 'flutter-tools',    name: 'Flutter Tools',       category: 'language', description: 'Widget builders, hot reload, emulators', version: '4.0.2', author: 'Dart Team', stars: 4.7, downloads: '8M' },
  { id: 'gitlens',          name: 'GitLens Pro',         category: 'productivity', description: 'Supercharge Git — blame, history, insights', version: '14.0.0', author: 'GitKraken', stars: 4.9, downloads: '22M' },
  { id: 'prettier',         name: 'Prettier',            category: 'formatter', description: 'Opinionated code formatter', version: '10.1.0', author: 'Prettier', stars: 4.7, downloads: '30M' },
  { id: 'eslint',           name: 'ESLint',              category: 'linter', description: 'Integrate ESLint into Nexus IDE', version: '2.4.4', author: 'Microsoft', stars: 4.6, downloads: '25M' },
  { id: 'cyberpunk-theme',  name: 'Cyberpunk Synthwave', category: 'theme', description: 'High-contrast glowing neon theme', version: '0.8.9', author: 'ProfessionalDesigns', stars: 4.8, downloads: '3M' },
  { id: 'nord-theme',       name: 'Nord',                category: 'theme', description: 'Arctic, north-bluish color palette', version: '1.4.0', author: 'arcticicestudio', stars: 4.7, downloads: '5M' },
  { id: 'docker-extension', name: 'Docker',              category: 'devops', description: 'Docker container management from IDE', version: '1.26.0', author: 'Microsoft', stars: 4.5, downloads: '18M' },
  { id: 'thunder-client',   name: 'Thunder Client',      category: 'api', description: 'Lightweight REST API client', version: '2.6.0', author: 'Thunder Client', stars: 4.8, downloads: '6M' },
  { id: 'copilot-duo',      name: 'Copilot Duo',         category: 'ai', description: 'Enhanced multi-agent AI auto-coder', version: '1.2.0', author: 'Nexus Team', stars: 4.9, downloads: '2M' },
  { id: 'tabnine',          name: 'Tabnine AI',          category: 'ai', description: 'AI code completion trained on your code', version: '3.9.0', author: 'Tabnine', stars: 4.6, downloads: '10M' }
];

app.get('/api/plugins/marketplace', (req, res) => {
  const { category, q } = req.query;
  let results = [...MARKETPLACE_CATALOG];
  if (category && category !== 'all') results = results.filter(p => p.category === category);
  if (q) results = results.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase()));
  const installed = fs.existsSync(PLUGINS_DIR) ? fs.readdirSync(PLUGINS_DIR) : [];
  results = results.map(p => ({ ...p, installed: installed.includes(p.id) }));
  res.json({ plugins: results, categories: ['all','language','productivity','formatter','linter','theme','devops','api','ai'] });
});

// ═══════════════════════════════════════════════════════
// PHASE 17 — Collaboration Platform (Enhanced)
// ═══════════════════════════════════════════════════════
app.get('/api/collab/rooms', (req, res) => {
  const rooms = Object.entries(collabRooms).map(([id, clients]) => ({
    id, userCount: clients.size, users: [...clients].map(c => c.nexusUser)
  }));
  res.json({ rooms });
});

// ═══════════════════════════════════════════════════════
// PHASE 18 — Cloud Workspace / Auto-Backup
// ═══════════════════════════════════════════════════════
const BACKUP_DIR = path.join(WORKSPACE_DIR, '.nexus_backups');
if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });

app.post('/api/cloud/backup', (req, res) => {
  const { filePath, content } = req.body;
  if (!filePath || content === undefined) return res.status(400).json({ error: 'filePath and content required' });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safeName = filePath.replace(/[/\\]/g, '__');
  const backupPath = path.join(BACKUP_DIR, `${safeName}.${ts}.bak`);
  try {
    fs.writeFileSync(backupPath, content, 'utf-8');
    // Clean old backups (keep 10 per file)
    const all = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith(safeName)).sort();
    if (all.length > 10) all.slice(0, all.length - 10).forEach(f => fs.unlinkSync(path.join(BACKUP_DIR, f)));
    res.json({ success: true, backupPath });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/cloud/history', (req, res) => {
  const { filePath } = req.query;
  try {
    const safeName = (filePath || '').replace(/[/\\]/g, '__');
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => !filePath || f.startsWith(safeName))
      .map(f => {
        const st = fs.statSync(path.join(BACKUP_DIR, f));
        return { name: f, size: st.size, modified: st.mtime.toISOString() };
      }).sort((a, b) => new Date(b.modified) - new Date(a.modified));
    res.json({ history: files.slice(0, 20) });
  } catch { res.json({ history: [] }); }
});

app.get('/api/cloud/restore', (req, res) => {
  const { backupName } = req.query;
  if (!backupName) return res.status(400).json({ error: 'backupName required' });
  const bp = path.join(BACKUP_DIR, backupName);
  if (!bp.startsWith(BACKUP_DIR)) return res.status(403).json({ error: 'Access denied' });
  try {
    const content = fs.readFileSync(bp, 'utf-8');
    res.json({ content });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/cloud/status', (req, res) => {
  try {
    const files = fs.readdirSync(BACKUP_DIR);
    const totalSize = files.reduce((acc, f) => {
      try { return acc + fs.statSync(path.join(BACKUP_DIR, f)).size; } catch { return acc; }
    }, 0);
    res.json({ backupCount: files.length, totalSizeMB: Math.round(totalSize / 1024 / 1024 * 100) / 100, backupDir: BACKUP_DIR });
  } catch { res.json({ backupCount: 0, totalSizeMB: 0 }); }
});

// ═══════════════════════════════════════════════════════
// PHASE 19 — Container & Virtual Dev Environment (Docker)
// ═══════════════════════════════════════════════════════
app.get('/api/docker/status', (req, res) => {
  exec('docker info --format "{{.ServerVersion}}" 2>/dev/null', (err, stdout) => {
    if (err || !stdout.trim()) return res.json({ available: false, error: 'Docker not running or not installed' });
    res.json({ available: true, version: stdout.trim() });
  });
});

app.get('/api/docker/containers', (req, res) => {
  exec('docker ps -a --format "{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.Ports}}" 2>/dev/null', (err, stdout) => {
    if (err) return res.json({ containers: [], error: err.message });
    const containers = stdout.trim().split('\n').filter(Boolean).map(line => {
      const [id, name, image, status, ports] = line.split('|');
      return { id, name, image, status, ports: ports || '', running: (status || '').startsWith('Up') };
    });
    res.json({ containers });
  });
});

app.get('/api/docker/images', (req, res) => {
  exec('docker images --format "{{.ID}}|{{.Repository}}|{{.Tag}}|{{.Size}}" 2>/dev/null', (err, stdout) => {
    if (err) return res.json({ images: [], error: err.message });
    const images = stdout.trim().split('\n').filter(Boolean).map(line => {
      const [id, repo, tag, size] = line.split('|');
      return { id, repo, tag, size };
    });
    res.json({ images });
  });
});

app.post('/api/docker/run', (req, res) => {
  const { image, name, ports, env, detach = true } = req.body;
  if (!image) return res.status(400).json({ error: 'image required' });
  const portFlags = (ports || []).map(p => `-p ${p}`).join(' ');
  const envFlags  = (env || []).map(e => `-e ${e}`).join(' ');
  const nameFlag  = name ? `--name ${name}` : '';
  const detachFlag= detach ? '-d' : '';
  const cmd = `docker run ${detachFlag} ${nameFlag} ${portFlags} ${envFlags} ${image}`.trim();
  exec(cmd, { timeout: 30000 }, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ success: true, containerId: stdout.trim() });
  });
});

app.post('/api/docker/stop', (req, res) => {
  const { container } = req.body;
  if (!container) return res.status(400).json({ error: 'container required' });
  exec(`docker stop ${container}`, (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.post('/api/docker/remove', (req, res) => {
  const { container, force = false } = req.body;
  if (!container) return res.status(400).json({ error: 'container required' });
  exec(`docker rm ${force ? '-f' : ''} ${container}`, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.get('/api/docker/devcontainer', (req, res) => {
  const devContainerPath = path.join(currentWorkspaceDir || WORKSPACE_DIR, '.devcontainer', 'devcontainer.json');
  const dockerfilePath   = path.join(currentWorkspaceDir || WORKSPACE_DIR, 'Dockerfile');
  const composePath      = path.join(currentWorkspaceDir || WORKSPACE_DIR, 'docker-compose.yml');
  res.json({
    hasDevContainer: fs.existsSync(devContainerPath),
    hasDockerfile:   fs.existsSync(dockerfilePath),
    hasCompose:      fs.existsSync(composePath)
  });
});

// ═══════════════════════════════════════════════════════
// PHASE 20 — Database & API Development Studio
// ═══════════════════════════════════════════════════════

// Database Studio — SQLite
let dbConnection = null;
let sqlite3;
try { sqlite3 = require('better-sqlite3'); } catch { sqlite3 = null; }

app.post('/api/database/connect', (req, res) => {
  const { dbPath } = req.body;
  if (!dbPath) return res.status(400).json({ error: 'dbPath required' });
  if (!sqlite3) return res.status(501).json({ error: 'SQLite not installed. Run: npm install better-sqlite3' });
  try {
    const fullPath = path.isAbsolute(dbPath) ? dbPath : path.join(currentWorkspaceDir || WORKSPACE_DIR, dbPath);
    dbConnection = sqlite3(fullPath);
    const tables = dbConnection.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    res.json({ success: true, path: fullPath, tables: tables.map(t => t.name) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/database/query', (req, res) => {
  const { sql } = req.body;
  if (!sql) return res.status(400).json({ error: 'sql required' });
  if (!dbConnection) return res.status(400).json({ error: 'No database connected. Use /api/database/connect first.' });
  try {
    const start = Date.now();
    const upperSql = sql.trim().toUpperCase();
    if (upperSql.startsWith('SELECT') || upperSql.startsWith('WITH') || upperSql.startsWith('PRAGMA')) {
      const rows = dbConnection.prepare(sql).all();
      const elapsed = Date.now() - start;
      res.json({ rows, rowCount: rows.length, elapsed, columns: rows.length ? Object.keys(rows[0]) : [] });
    } else {
      const info = dbConnection.prepare(sql).run();
      res.json({ changes: info.changes, lastInsertRowid: info.lastInsertRowid, elapsed: Date.now() - start });
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/database/tables', (req, res) => {
  if (!dbConnection) return res.json({ tables: [], error: 'No database connected' });
  try {
    const tables = dbConnection.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const result = tables.map(t => {
      const cols = dbConnection.prepare(`PRAGMA table_info(${t.name})`).all();
      const count = dbConnection.prepare(`SELECT COUNT(*) as cnt FROM "${t.name}"`).get();
      return { name: t.name, columns: cols, rowCount: count.cnt };
    });
    res.json({ tables: result });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// API Studio — REST Client
app.post('/api/studio/request', async (req, res) => {
  const { method = 'GET', url, headers = {}, body: reqBody, timeout = 10000 } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    const fetchOpts = {
      method, signal: controller.signal,
      headers: { 'User-Agent': 'Nexus IDE API Studio/1.0', ...headers }
    };
    if (reqBody && !['GET','HEAD'].includes(method.toUpperCase())) {
      fetchOpts.body = typeof reqBody === 'string' ? reqBody : JSON.stringify(reqBody);
    }
    const response = await fetch(url, fetchOpts);
    clearTimeout(timer);
    const elapsed = Date.now() - start;
    const respHeaders = {};
    response.headers.forEach((v, k) => { respHeaders[k] = v; });
    let respBody;
    const ct = response.headers.get('content-type') || '';
    if (ct.includes('json')) { try { respBody = await response.json(); } catch { respBody = await response.text(); } }
    else respBody = await response.text();
    res.json({ status: response.status, statusText: response.statusText, headers: respHeaders, body: respBody, elapsed });
  } catch (err) {
    const elapsed = Date.now() - start;
    res.json({ error: err.message, elapsed });
  }
});

// API Collections
const API_COLLECTIONS_FILE = path.join(WORKSPACE_DIR, '.nexus_api_collections.json');
app.get('/api/studio/collections', (req, res) => {
  try {
    const data = fs.existsSync(API_COLLECTIONS_FILE) ? JSON.parse(fs.readFileSync(API_COLLECTIONS_FILE, 'utf-8')) : { collections: [] };
    res.json(data);
  } catch { res.json({ collections: [] }); }
});
app.post('/api/studio/collections', (req, res) => {
  const { name, requests = [] } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  let data = { collections: [] };
  if (fs.existsSync(API_COLLECTIONS_FILE)) { try { data = JSON.parse(fs.readFileSync(API_COLLECTIONS_FILE, 'utf-8')); } catch {} }
  data.collections.push({ id: Date.now().toString(36), name, requests, createdAt: new Date().toISOString() });
  fs.writeFileSync(API_COLLECTIONS_FILE, JSON.stringify(data, null, 2));
  res.json({ success: true });
});

server.listen(port, () => {
  console.log(`[Nexus IDE Backend] Running on http://localhost:${port}`);
  console.log(`[Nexus IDE] Terminal WS: ws://localhost:${port}/api/terminal`);
  console.log(`[Nexus IDE] Collab WS:   ws://localhost:${port}/api/collab?room=<id>&user=<name>`);
});

