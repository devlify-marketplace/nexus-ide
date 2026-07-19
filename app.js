// ----------------------------------------------------
// NEXUS IDE - ACTIVE WORKSPACE CLIENT (app.js)
// ----------------------------------------------------

let editor = null;
let activeFilePath = null;
let activeTabFileId = null;
let openTabs = [];
let fileIdMap = {}; // Maps node ID -> relative path
let terminalWS = null;
let autoSaveTimeout = null;
let recognition = null;
let voiceActive = false;

// Monaco Language mappings
const langMapping = {
  rs: 'rust',
  ts: 'typescript',
  tsx: 'typescript',
  dart: 'dart',
  json: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  html: 'html',
  css: 'css',
  js: 'javascript',
  md: 'markdown'
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();
  
  // Set up settings and events
  setupEventListeners();

  // Initialize Monaco Editor Frame
  initMonaco();

  // Initialize Terminal WebSocket Connection
  initTerminalWebSocket();

  // Fetch and Load real workspace files
  loadWorkspace();

  // Load AI Settings Configuration
  loadAISettings();

  // Initialize Speech Voice Engine
  initVoiceEngine();

  // Load Git Status Changes
  loadGitStatus();
});

// Load saved AI configurations from server
function loadAISettings() {
  fetch('/api/settings')
    .then(res => res.json())
    .then(data => {
      const providerSelect = document.getElementById('ai-provider');
      const keyInput = document.getElementById('ai-key');
      const wrapper = document.getElementById('ai-key-wrapper');

      if (providerSelect) providerSelect.value = data.provider;
      if (wrapper) {
        if (data.provider === 'mock') {
          wrapper.style.display = 'none';
        } else {
          wrapper.style.display = 'block';
        }
      }

      if (keyInput) {
        if (data.hasKey) {
          keyInput.value = '';
          keyInput.placeholder = '•••••••••••••••• (API Key Saved)';
        } else {
          keyInput.value = '';
          keyInput.placeholder = 'Enter API key...';
        }
      }
    })
    .catch(err => console.error('Error loading AI settings:', err));
}

// Fetch real-time Git status from backend
function loadGitStatus() {
  fetch('/api/git/status')
    .then(res => res.json())
    .then(data => {
      const list = document.querySelector('.git-changes-list');
      const changesHeader = document.querySelector('.git-section-header .changes-count');
      const badgeCount = document.querySelector('.badge-count');

      if (!list) return;

      list.innerHTML = '';
      if (!data.isRepo || data.files.length === 0) {
        list.innerHTML = '<div class="empty-state">No changes detected.</div>';
        if (changesHeader) changesHeader.textContent = '0 files';
        if (badgeCount) badgeCount.textContent = '';
      } else {
        if (changesHeader) changesHeader.textContent = `${data.files.length} files`;
        if (badgeCount) badgeCount.textContent = data.files.length;

        data.files.forEach(file => {
          const item = document.createElement('div');
          item.className = 'git-file-item';
          item.innerHTML = `
            <i data-lucide="file" class="git-icon ${file.status}"></i>
            <span class="file-path">${file.path}</span>
            <span class="git-badge ${file.status}">${file.code}</span>
          `;
          list.appendChild(item);
        });
        lucide.createIcons();
      }
    })
    .catch(err => console.error('Error reading git status:', err));
}

// Initialize Speech Recognition Voice Engine
function initVoiceEngine() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('Speech Recognition not supported in this browser.');
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onstart = () => {
    const voiceStatusText = document.getElementById('voice-status-text');
    if (voiceStatusText) {
      voiceStatusText.textContent = "Listening...";
      voiceStatusText.style.color = "var(--accent)";
    }
    const visualizer = document.querySelector('.voice-visualizer');
    if (visualizer) visualizer.classList.add('active');
  };

  recognition.onerror = (event) => {
    console.error('Speech recognition error:', event.error);
  };

  recognition.onend = () => {
    if (voiceActive && !window.speechSynthesis.speaking) {
      try {
        recognition.start();
      } catch (e) {}
    }
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (!transcript.trim()) return;

    appendChatMessage('user', transcript);
    
    const voiceStatusText = document.getElementById('voice-status-text');
    if (voiceStatusText) {
      voiceStatusText.textContent = "Thinking...";
      voiceStatusText.style.color = "var(--accent-secondary)";
    }

    const activeContent = editor ? editor.getValue() : '';
    const activeName = activeFilePath || '';

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: transcript,
        activeFileContent: activeContent,
        activeFileName: activeName
      })
    })
    .then(res => res.json())
    .then(data => {
      appendChatMessage('system', data.reply);
      speakResponse(data.reply);
    })
    .catch(err => {
      console.error('Voice chat request failed:', err);
      speakResponse("I encountered an issue connecting to the AI sub-daemon process.");
    });
  };
}

// Synthesize and speak AI partner textual response out loud
function speakResponse(text) {
  const voiceFeedbackEnabled = document.getElementById('voice-feedback');
  if (voiceFeedbackEnabled && !voiceFeedbackEnabled.checked) {
    const voiceStatusText = document.getElementById('voice-status-text');
    if (voiceStatusText) {
      voiceStatusText.textContent = "Voice Partner Standing By";
      voiceStatusText.style.color = "var(--text-bright)";
    }
    const visualizer = document.querySelector('.voice-visualizer');
    if (visualizer) visualizer.classList.remove('active');
    return;
  }

  window.speechSynthesis.cancel();

  // Strip markdown codeblocks, symbols, backticks for readable speech
  const cleanText = text.replace(/`{3}[\s\S]*?`{3}/g, '[code block omitted]')
                        .replace(/[*_#`\-]/g, '');

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];

  utterance.onstart = () => {
    const voiceStatusText = document.getElementById('voice-status-text');
    if (voiceStatusText) {
      voiceStatusText.textContent = "Replying...";
      voiceStatusText.style.color = "var(--success)";
    }
    const visualizer = document.querySelector('.voice-visualizer');
    if (visualizer) visualizer.classList.add('active');
  };

  utterance.onend = () => {
    const voiceStatusText = document.getElementById('voice-status-text');
    if (voiceStatusText) {
      voiceStatusText.textContent = "Listening...";
      voiceStatusText.style.color = "var(--accent)";
    }
    if (voiceActive && recognition) {
      try {
        recognition.start();
      } catch (e) {}
    }
  };

  window.speechSynthesis.speak(utterance);
}

// Monaco Editor setup
function initMonaco() {
  require(['vs/editor/editor.main'], function() {
    editor = monaco.editor.create(document.getElementById('monaco-editor-container'), {
      value: `// Welcome to Nexus IDE\n// Double-click any file in the explorer tree to open and edit.`,
      language: 'javascript',
      theme: 'vs-dark',
      fontSize: 14,
      fontFamily: 'JetBrains Mono',
      minimap: { enabled: true },
      wordWrap: 'on',
      automaticLayout: true,
      cursorBlinking: 'smooth',
      smoothScrolling: true,
      roundedSelection: true
    });

    // Update cursor position in status bar
    editor.onDidChangeCursorPosition((e) => {
      const position = e.position;
      document.querySelector('.cursor-pos span').textContent = `Ln ${position.lineNumber}, Col ${position.column}`;
    });

    // Debounced Auto-Save on content change
    editor.onDidChangeModelContent(() => {
      if (activeFilePath) {
        clearTimeout(autoSaveTimeout);
        autoSaveTimeout = setTimeout(() => {
          saveCurrentFile();
        }, 1500); // Auto-save 1.5 seconds after typing stops
      }
    });
  });
}

// Fetch and render directory tree
function loadWorkspace() {
  fetch('/api/workspace/files')
    .then(res => res.json())
    .then(data => {
      // Update Title / Project name
      document.getElementById('project-name').textContent = data.name;
      
      const treeContainer = document.getElementById('file-tree-container');
      treeContainer.innerHTML = '';
      fileIdMap = {}; // Reset ID map

      const buildTreeHTML = (nodes) => {
        let html = '';
        nodes.forEach(node => {
          fileIdMap[node.id] = { path: node.path, name: node.name, ext: node.ext };

          if (node.type === 'folder') {
            html += `
              <div class="tree-item">
                <div class="tree-node folder" data-node-id="${node.id}" onclick="toggleFolder(this)">
                  <i data-lucide="chevron-right" class="folder-arrow"></i>
                  <i data-lucide="folder" class="node-icon-folder"></i>
                  <span>${node.name}</span>
                </div>
                <div class="folder-children">
                  ${buildTreeHTML(node.children)}
                </div>
              </div>
            `;
          } else {
            html += `
              <div class="tree-node file" data-node-id="${node.id}" onclick="openFile('${node.id}')">
                <i data-lucide="file" class="node-icon-file ${node.ext || 'text'}"></i>
                <span>${node.name}</span>
              </div>
            `;
          }
        });
        return html;
      };

      treeContainer.innerHTML = buildTreeHTML(data.tree);
      lucide.createIcons();

      // Open a default file if available
      const firstFileId = Object.keys(fileIdMap).find(id => fileIdMap[id].ext);
      if (firstFileId && openTabs.length === 0) {
        openFile(firstFileId);
      }
    })
    .catch(err => {
      console.error('Error fetching workspace directory tree:', err);
    });
}

// Expand / Collapse Folder in Explorer UI
function toggleFolder(element) {
  element.classList.toggle('expanded');
  const children = element.nextElementSibling;
  if (element.classList.contains('expanded')) {
    children.style.display = 'block';
  } else {
    children.style.display = 'none';
  }
}

// Open File in Monaco Editor
function openFile(fileId) {
  const fileMeta = fileIdMap[fileId];
  if (!fileMeta || !fileMeta.ext) return;

  activeTabFileId = fileId;
  activeFilePath = fileMeta.path;

  fetch(`/api/workspace/read?path=${encodeURIComponent(fileMeta.path)}`)
    .then(res => res.json())
    .then(data => {
      if (editor) {
        const lang = langMapping[fileMeta.ext] || 'text';
        const model = monaco.editor.createModel(data.content, lang);
        editor.setModel(model);
        
        // Update breadcrumbs and language indicator
        document.getElementById('breadcrumbs-filename').textContent = fileMeta.name;
        document.getElementById('editor-lang-indicator').querySelector('span').textContent = fileMeta.ext.toUpperCase();
      }

      // Update explorer tree selection highlight
      document.querySelectorAll('.tree-node.file').forEach(el => {
        if (el.getAttribute('data-node-id') === fileId) {
          el.classList.add('active-file');
        } else {
          el.classList.remove('active-file');
        }
      });

      // Handle Tab Addition
      if (!openTabs.includes(fileId)) {
        openTabs.push(fileId);
      }
      renderTabs();
    })
    .catch(err => {
      console.error('Error reading file:', err);
    });
}

// Render Opened Tabs
function renderTabs() {
  const tabsContainer = document.getElementById('editor-tabs-container');
  tabsContainer.innerHTML = '';

  openTabs.forEach(tabId => {
    const fileMeta = fileIdMap[tabId];
    if (!fileMeta) return;

    const isActive = tabId === activeTabFileId;
    const tabEl = document.createElement('div');
    tabEl.className = `editor-tab ${isActive ? 'active' : ''}`;
    tabEl.innerHTML = `
      <i data-lucide="file" class="node-icon-file ${fileMeta.ext || 'text'}" style="width: 14px; height: 14px;"></i>
      <span>${fileMeta.name}</span>
      <div class="editor-tab-close" onclick="closeTab(event, '${tabId}')">
        <i data-lucide="x"></i>
      </div>
    `;
    
    tabEl.addEventListener('click', (e) => {
      if (!e.target.closest('.editor-tab-close')) {
        openFile(tabId);
      }
    });

    tabsContainer.appendChild(tabEl);
  });
  
  lucide.createIcons();
}

// Close a Tab
function closeTab(event, tabId) {
  event.stopPropagation();
  openTabs = openTabs.filter(id => id !== tabId);
  
  if (activeTabFileId === tabId) {
    if (openTabs.length > 0) {
      openFile(openTabs[openTabs.length - 1]);
    } else {
      activeTabFileId = null;
      activeFilePath = null;
      if (editor) editor.setValue('// No files open.');
      document.getElementById('breadcrumbs-filename').textContent = 'None';
      document.getElementById('editor-lang-indicator').querySelector('span').textContent = 'TEXT';
      document.querySelectorAll('.tree-node.file').forEach(el => el.classList.remove('active-file'));
    }
  }
  renderTabs();
}

// Save active file to backend
function saveCurrentFile() {
  if (!activeFilePath || !editor) return;

  const content = editor.getValue();
  fetch('/api/workspace/write', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: activeFilePath, content })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // Brief visual flash on breadcrumb for save feedback
      const breadcrumb = document.getElementById('breadcrumbs-bar');
      breadcrumb.style.backgroundColor = 'rgba(16, 185, 129, 0.12)';
      setTimeout(() => {
        breadcrumb.style.backgroundColor = 'transparent';
      }, 500);
      loadGitStatus();
    }
  })
  .catch(err => {
    console.error('Error saving file:', err);
  });
}

// Initialize Terminal WebSocket connection
function initTerminalWebSocket() {
  const socketProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socketUrl = `${socketProtocol}//${window.location.host}/api/terminal`;
  
  terminalWS = new WebSocket(socketUrl);

  terminalWS.onopen = () => {
    console.log('[Terminal WS] Connected successfully.');
  };

  terminalWS.onmessage = (event) => {
    const payload = JSON.parse(event.data);
    if (payload.type === 'output') {
      appendTerminalOutput(payload.data);
    }
  };

  terminalWS.onclose = () => {
    appendTerminalOutput('\r\n[Terminal disconnected from backend. Retrying...]\r\n');
    setTimeout(initTerminalWebSocket, 3000);
  };

  terminalWS.onerror = (err) => {
    console.error('[Terminal WS] Error:', err);
  };
}

// Append terminal output stream
function appendTerminalOutput(data) {
  const termOutput = document.getElementById('terminal-output-container');
  const inputRow = termOutput.querySelector('.command-row');
  
  // Format ANSI code lines into simple text
  const cleanData = data.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
  
  const span = document.createElement('span');
  span.textContent = cleanData;
  
  termOutput.insertBefore(span, inputRow);
  termOutput.scrollTop = termOutput.scrollHeight;
}

// Send interactive command line
function handleTerminalKeydown(e) {
  if (e.key === 'Enter') {
    const cmd = e.target.value;
    e.target.value = '';

    if (cmd.trim() === 'clear') {
      // Clear terminal screen
      const termOutput = document.getElementById('terminal-output-container');
      const inputRow = termOutput.querySelector('.command-row').cloneNode(true);
      termOutput.innerHTML = '';
      termOutput.appendChild(inputRow);
      
      // Reattach listener
      const newInput = inputRow.querySelector('#terminal-input');
      newInput.value = '';
      newInput.addEventListener('keydown', handleTerminalKeydown);
      newInput.focus();
      return;
    }

    if (terminalWS && terminalWS.readyState === WebSocket.OPEN) {
      terminalWS.send(JSON.stringify({ type: 'input', data: cmd + '\n' }));
    }
  }
}

// AI Message response Handler
function handleUserMessage() {
  const input = document.getElementById('ai-chat-input');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  appendChatMessage('user', text);

  const activeContent = editor ? editor.getValue() : '';
  const activeName = activeFilePath || '';

  // Send request to AI server endpoint
  fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      message: text,
      activeFileContent: activeContent,
      activeFileName: activeName
    })
  })
  .then(res => res.json())
  .then(data => {
    appendChatMessage('system', data.reply);
    if (text.toLowerCase().includes('refactor') || text.toLowerCase().includes('optimize')) {
      triggerOrchestratorJob('Local File System Optimizations');
    }
  })
  .catch(err => {
    console.error('Error fetching AI chat:', err);
    appendChatMessage('system', 'I encountered an issue connecting to the AI sub-daemon process.');
  });
}

// Append Chat line helper
function appendChatMessage(sender, content) {
  const box = document.getElementById('chat-messages-box');
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-msg ${sender === 'user' ? 'user' : 'system'}`;
  
  const name = sender === 'user' ? 'You' : 'Nexus Partner';
  msgDiv.innerHTML = `
    <div class="chat-sender">${name}</div>
    <div class="chat-content">${content}</div>
    <div class="chat-time">Just Now</div>
  `;
  
  box.appendChild(msgDiv);
  box.scrollTop = box.scrollHeight;
}

// AI Quick Actions
function handleAIQuickAction(actionType) {
  // Focus AI Panel
  document.getElementById('ai-partner-panel').classList.remove('collapsed');
  
  if (actionType === 'explain') {
    appendChatMessage('user', 'Explain the code inside the active editor window.');
    
    const code = editor ? editor.getValue() : '';
    const activeName = activeFilePath || '';
    
    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: 'Explain the active code buffer in the editor',
        activeFileContent: code,
        activeFileName: activeName
      })
    })
    .then(res => res.json())
    .then(data => {
      appendChatMessage('system', data.reply);
    });
  } else if (actionType === 'refactor') {
    appendChatMessage('user', 'Refactor and optimize the active file.');
    triggerOrchestratorJob('Active Editor Optimization');
    
    const code = editor ? editor.getValue() : '';
    const activeName = activeFilePath || '';

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Refactor and optimize the active code buffer. Return the optimized code block.',
        activeFileContent: code,
        activeFileName: activeName
      })
    })
    .then(res => res.json())
    .then(data => {
      appendChatMessage('system', 'Refactoring active buffer completed.');
      
      // If we got a real code block back from a live LLM, let's extract it or load it directly
      let newCode = data.reply;
      // If the reply contains code blocks, let's parse them or update the editor directly
      const codeBlockRegex = /```[a-zA-Z]*\n([\s\S]*?)```/;
      const match = newCode.match(codeBlockRegex);
      if (match && match[1]) {
        newCode = match[1];
      }
      
      if (editor && newCode && newCode !== data.reply) {
        editor.setValue(newCode);
        saveCurrentFile();
      } else if (editor) {
        // Fallback for simple simulated reply
        let currentCode = editor.getValue();
        if (!currentCode.includes('// Optimized by Nexus Partner')) {
          editor.setValue('// Optimized by Nexus Partner\n' + currentCode);
          saveCurrentFile();
        }
      }
    })
    .catch(err => {
      console.error('Error refactoring code:', err);
    });
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Sidebar tab activation
  const activityButtons = document.querySelectorAll('.activity-btn[data-tab]');
  activityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');
      const sidebar = document.getElementById('sidebar-panel');

      if (btn.classList.contains('active')) {
        sidebar.classList.add('collapsed');
        btn.classList.remove('active');
        return;
      }

      sidebar.classList.remove('collapsed');
      activityButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      document.getElementById('sidebar-title').textContent = tabName.charAt(0).toUpperCase() + tabName.slice(1);

      document.querySelectorAll('.sidebar-content').forEach(content => {
        content.classList.remove('active');
      });
      document.getElementById(`content-${tabName}`).classList.add('active');
    });
  });

  // Settings buttons theme selector
  const themeSelectBtns = document.querySelectorAll('.theme-select');
  themeSelectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeSelectBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const selectedTheme = btn.getAttribute('data-theme');
      document.body.className = `theme-${selectedTheme}`;
    });
  });

  // Editor Settings inputs
  document.getElementById('editor-font-size').addEventListener('change', (e) => {
    if (editor) editor.updateOptions({ fontSize: parseInt(e.target.value) });
  });

  document.getElementById('editor-tab-size').addEventListener('change', (e) => {
    if (editor) editor.getModel().updateOptions({ tabSize: parseInt(e.target.value) });
  });

  document.getElementById('editor-minimap').addEventListener('change', (e) => {
    if (editor) editor.updateOptions({ minimap: { enabled: e.target.checked } });
  });

  document.getElementById('editor-wordwrap').addEventListener('change', (e) => {
    if (editor) editor.updateOptions({ wordWrap: e.target.checked ? 'on' : 'off' });
  });

  // AI Provider key field toggle
  const aiProviderSelect = document.getElementById('ai-provider');
  const aiKeyWrapper = document.getElementById('ai-key-wrapper');
  
  if (aiProviderSelect && aiKeyWrapper) {
    aiProviderSelect.addEventListener('change', (e) => {
      if (e.target.value === 'mock') {
        aiKeyWrapper.style.display = 'none';
      } else {
        aiKeyWrapper.style.display = 'block';
      }
    });
  }

  // Save AI Settings
  const saveAiSettingsBtn = document.getElementById('save-ai-settings-btn');
  if (saveAiSettingsBtn) {
    saveAiSettingsBtn.addEventListener('click', () => {
      const provider = aiProviderSelect.value;
      const apiKey = document.getElementById('ai-key').value;
      
      saveAiSettingsBtn.textContent = 'Saving...';
      saveAiSettingsBtn.disabled = true;

      fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey })
      })
      .then(res => res.json())
      .then(data => {
        saveAiSettingsBtn.textContent = 'Saved!';
        saveAiSettingsBtn.style.backgroundColor = 'var(--success)';
        loadAISettings();
        setTimeout(() => {
          saveAiSettingsBtn.textContent = 'Save Credentials';
          saveAiSettingsBtn.disabled = false;
          saveAiSettingsBtn.style.backgroundColor = '';
        }, 1500);
      })
      .catch(err => {
        console.error('Error saving settings:', err);
        saveAiSettingsBtn.textContent = 'Error';
        saveAiSettingsBtn.disabled = false;
        setTimeout(() => {
          saveAiSettingsBtn.textContent = 'Save Credentials';
        }, 1500);
      });
    });
  }

  // Bottom terminal toggle
  const togglePanelBtn = document.getElementById('toggle-panel-btn');
  togglePanelBtn.addEventListener('click', () => {
    const termPanel = document.getElementById('terminal-panel');
    termPanel.classList.toggle('collapsed');
  });

  // Panel tabs navigation
  const panelTabs = document.querySelectorAll('.panel-tab-btn');
  panelTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      panelTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const panelId = tab.getAttribute('data-panel');

      document.querySelectorAll('.panel-section').forEach(section => {
        section.classList.remove('active');
      });
      document.getElementById(`panel-${panelId}`).classList.add('active');
      document.getElementById('terminal-panel').classList.remove('collapsed');
    });
  });

  // Terminal input key listener
  document.getElementById('terminal-input').addEventListener('keydown', handleTerminalKeydown);

  // Clear Terminal Button
  document.getElementById('clear-terminal-btn').addEventListener('click', () => {
    const termOutput = document.getElementById('terminal-output-container');
    const inputRow = termOutput.querySelector('.command-row').cloneNode(true);
    termOutput.innerHTML = '';
    termOutput.appendChild(inputRow);
    const newInput = inputRow.querySelector('#terminal-input');
    newInput.value = '';
    newInput.addEventListener('keydown', handleTerminalKeydown);
  });

  // AI Chat inputs
  const aiChatInput = document.getElementById('ai-chat-input');
  document.getElementById('send-chat-btn').addEventListener('click', handleUserMessage);
  aiChatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserMessage();
    }
  });

  // AI Quick action buttons
  document.getElementById('ai-btn-explain').addEventListener('click', () => handleAIQuickAction('explain'));
  document.getElementById('ai-btn-refactor').addEventListener('click', () => handleAIQuickAction('refactor'));

  // AI Voice Wave activation
  const voiceTriggerBtn = document.getElementById('voice-trigger-btn');
  const headerVoiceBtn = document.getElementById('header-voice-btn');

  const toggleVoiceMode = () => {
    voiceActive = !voiceActive;
    voiceTriggerBtn.classList.toggle('active', voiceActive);
    headerVoiceBtn.classList.toggle('active', voiceActive);
    const visualizer = document.querySelector('.voice-visualizer');
    const voiceStatusText = document.getElementById('voice-status-text');

    if (voiceActive) {
      if (visualizer) visualizer.classList.add('active');
      if (voiceStatusText) {
        voiceStatusText.textContent = "Listening...";
        voiceStatusText.style.color = "var(--accent)";
      }
      
      if (recognition) {
        try {
          recognition.start();
        } catch (e) {
          console.error('Error starting recognition:', e);
        }
      } else {
        if (voiceStatusText) {
          voiceStatusText.textContent = "Voice Unsupported (Offline)";
          voiceStatusText.style.color = "var(--accent-secondary)";
        }
      }
    } else {
      if (visualizer) visualizer.classList.remove('active');
      if (voiceStatusText) {
        voiceStatusText.textContent = "Voice Partner Standing By";
        voiceStatusText.style.color = "var(--text-bright)";
      }
      
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {}
      }
      window.speechSynthesis.cancel();
    }
  };

  voiceTriggerBtn.addEventListener('click', toggleVoiceMode);
  headerVoiceBtn.addEventListener('click', () => {
    document.getElementById('ai-partner-panel').classList.remove('collapsed');
    toggleVoiceMode();
  });

  // AI layout tab buttons
  const aiTabs = document.querySelectorAll('.ai-tab-btn');
  aiTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      aiTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const aitabId = tab.getAttribute('data-aitab');

      document.querySelectorAll('.ai-tab-content').forEach(content => {
        content.classList.remove('active');
      });
      document.getElementById(`aitab-${aitabId}`).classList.add('active');
    });
  });

  // Save manual shortcut (Ctrl+S or Cmd+S)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveCurrentFile();
    }
  });

  // Global search input focus (Cmd+P)
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
      e.preventDefault();
      const globalSearch = document.getElementById('global-search');
      globalSearch.removeAttribute('readonly');
      globalSearch.focus();
    }
  });

  document.getElementById('global-search').addEventListener('blur', (e) => {
    e.target.setAttribute('readonly', 'true');
  });

  // Global search execution mock
  document.getElementById('global-search').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.toLowerCase();
      e.target.value = '';
      e.target.blur();

      const searchBtn = document.querySelector('.activity-btn[data-tab="search"]');
      searchBtn.click();
      document.getElementById('search-query').value = q;
      
      const resultsContainer = document.getElementById('search-results-list');
      resultsContainer.innerHTML = '';

      let found = false;
      Object.keys(fileIdMap).forEach(id => {
        const file = fileIdMap[id];
        if (file.name && file.name.toLowerCase().includes(q)) {
          found = true;
          const item = document.createElement('div');
          item.className = 'search-res-item';
          item.onclick = () => openFile(id);
          item.innerHTML = `
            <div class="search-res-file">${file.name}</div>
            <div class="search-res-match">${file.path}</div>
          `;
          resultsContainer.appendChild(item);
        }
      });

      if (!found) {
        resultsContainer.innerHTML = `<div class="empty-state">No files matching '${q}' found.</div>`;
      }
    }
  });

  // Source Control Commit & Push Button
  const commitBtn = document.getElementById('git-commit-btn');
  const commitMsgInput = document.getElementById('commit-message');
  if (commitBtn && commitMsgInput) {
    commitBtn.addEventListener('click', () => {
      const message = commitMsgInput.value.trim();
      if (!message) {
        alert('Please enter a commit message.');
        return;
      }
      commitBtn.textContent = 'Committing...';
      commitBtn.disabled = true;

      fetch('/api/git/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      })
      .then(res => res.json())
      .then(data => {
        commitBtn.textContent = 'Commit & Push';
        commitBtn.disabled = false;
        if (data.success) {
          commitMsgInput.value = '';
          appendTerminalOutput(`\r\n[Git Commit Success]:\r\n${data.output}\r\n`);
          loadGitStatus();
        } else {
          alert(`Commit failed: ${data.error}`);
        }
      })
      .catch(err => {
        commitBtn.textContent = 'Commit & Push';
        commitBtn.disabled = false;
        alert(`Commit request failed: ${err.message}`);
      });
    });
  }

  // Git Sync / Refresh Button
  const gitSyncBtn = document.getElementById('git-sync-btn');
  if (gitSyncBtn) {
    gitSyncBtn.addEventListener('click', () => {
      gitSyncBtn.classList.add('git-sync-spinning');
      loadGitStatus();
      setTimeout(() => gitSyncBtn.classList.remove('git-sync-spinning'), 1200);
    });
  }

  // Voice sidebar button shortcut → open AI panel voice tab
  const voiceSidebarBtn = document.getElementById('voice-sidebar-btn');
  if (voiceSidebarBtn) {
    voiceSidebarBtn.addEventListener('click', () => {
      const aiPanel = document.getElementById('ai-partner-panel');
      if (aiPanel) aiPanel.classList.remove('collapsed');
      // Activate Voice tab inside AI panel
      const voiceTabBtn = document.querySelector('.ai-tab-btn[data-aitab="voice"]');
      if (voiceTabBtn) voiceTabBtn.click();
    });
  }
}

// Orchestrator Simulator Trigger
function triggerOrchestratorJob(jobTitle) {
  // Focus orchestrator tab
  const agentTabBtn = document.querySelector('.ai-tab-btn[data-aitab="agents"]');
  agentTabBtn.click();

  const timeline = document.getElementById('agent-tasks-timeline');
  timeline.innerHTML = '';

  const addTimelineItem = (title, desc, status) => {
    const dotClass = status === 'active' ? 'active' : (status === 'done' ? 'done' : '');
    const div = document.createElement('div');
    div.className = 'timeline-item';
    div.innerHTML = `
      <div class="timeline-dot ${dotClass}"></div>
      <div class="timeline-content">
        <div class="timeline-task-title">${title}</div>
        <div class="timeline-task-desc">${desc}</div>
      </div>
    `;
    timeline.appendChild(div);
    timeline.scrollTop = timeline.scrollHeight;
  };

  const arch = document.getElementById('agent-architect');
  const back = document.getElementById('agent-backend');
  const devops = document.getElementById('agent-devops');
  const qa = document.getElementById('agent-qa');

  [arch, back, devops, qa].forEach(card => {
    card.className = 'agent-card status-idle';
    card.querySelector('.agent-status-label').textContent = 'Standing By';
  });

  setTimeout(() => {
    arch.className = 'agent-card status-active';
    arch.querySelector('.agent-status-label').textContent = 'Structuring API...';
    addTimelineItem('Principal Architect', `Defining layout schema for [${jobTitle}]`, 'active');
    
    setTimeout(() => {
      arch.className = 'agent-card status-done';
      arch.querySelector('.agent-status-label').textContent = 'Completed';
      
      back.className = 'agent-card status-active';
      back.querySelector('.agent-status-label').textContent = 'Writing backend handlers...';
      
      timeline.querySelectorAll('.timeline-dot')[0].className = 'timeline-dot done';
      addTimelineItem('Backend Engineer', 'Refining recursive fs tree traversal loops', 'active');
      
      setTimeout(() => {
        back.className = 'agent-card status-done';
        back.querySelector('.agent-status-label').textContent = 'Completed';
        
        qa.className = 'agent-card status-active';
        qa.querySelector('.agent-status-label').textContent = 'Validating traversal latency...';
        
        timeline.querySelectorAll('.timeline-dot')[1].className = 'timeline-dot done';
        addTimelineItem('QA Engineer', 'Validating folder access latency profiles', 'active');
        
        setTimeout(() => {
          qa.className = 'agent-card status-done';
          qa.querySelector('.agent-status-label').textContent = 'Completed';
          
          devops.className = 'agent-card status-active';
          devops.querySelector('.agent-status-label').textContent = 'Injecting dev environment...';
          
          timeline.querySelectorAll('.timeline-dot')[2].className = 'timeline-dot done';
          addTimelineItem('DevOps Engineer', 'Verifying active network ports configurations', 'active');
          
          setTimeout(() => {
            devops.className = 'agent-card status-done';
            devops.querySelector('.agent-status-label').textContent = 'Completed';
            
            timeline.querySelectorAll('.timeline-dot')[3].className = 'timeline-dot done';
            addTimelineItem('Orchestration complete', 'All agents successfully synced.', 'done');
          }, 1200);
        }, 1200);
      }, 1200);
    }, 1200);
  }, 400);
}
