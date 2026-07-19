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

// ─────────────────────────────────────────────────
// PHASE 5 — Inline AI Code Completion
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

server.listen(port, () => {
  console.log(`[Nexus IDE Backend] Running on http://localhost:${port}`);
  console.log(`[Nexus IDE] Terminal WS: ws://localhost:${port}/api/terminal`);
  console.log(`[Nexus IDE] Collab WS:   ws://localhost:${port}/api/collab?room=<id>&user=<name>`);
});
