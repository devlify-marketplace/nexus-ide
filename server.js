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

// Create HTTP and WebSocket Server
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/api/terminal' });

wss.on('connection', (ws) => {
  console.log('[Terminal WebSocket] Client connected.');

  // Spawn an interactive bash session
  const shell = spawn('bash', ['-i'], {
    cwd: WORKSPACE_DIR,
    env: { ...process.env, TERM: 'xterm-256color' }
  });

  // Pipe shell stdout/stderr back to client
  shell.stdout.on('data', (data) => {
    ws.send(JSON.stringify({ type: 'output', data: data.toString() }));
  });

  shell.stderr.on('data', (data) => {
    ws.send(JSON.stringify({ type: 'output', data: data.toString() }));
  });

  shell.on('close', (code) => {
    console.log(`[Terminal WebSocket] Shell closed with code ${code}`);
    ws.send(JSON.stringify({ type: 'output', data: `\r\n[Shell exited with code ${code}]\r\n` }));
    ws.close();
  });

  // Receive commands from client and write to shell stdin
  ws.on('message', (message) => {
    const payload = JSON.parse(message);
    if (payload.type === 'input') {
      shell.stdin.write(payload.data);
    }
  });

  ws.on('close', () => {
    console.log('[Terminal WebSocket] Client disconnected. Terminating shell.');
    shell.kill();
  });
});

server.listen(port, () => {
  console.log(`[Nexus IDE Backend] Running on http://localhost:${port}`);
});
