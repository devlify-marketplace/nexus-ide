// ----------------------------------------------------
// NEXUS IDE - ACTIVE WORKSPACE CLIENT (app.js)
// ----------------------------------------------------

let editor = null;
let activeFilePath = null;
let activeTabFileId = null;
let openTabs = [];
let fileIdMap = {};
let terminalWS = null;
let autoSaveTimeout = null;
let recognition = null;
let voiceActive = false;
// Phase 5
let completionDebounce = null;
let completionProvider = null;
// Phase 10
let collabWS = null;
let collabRoom = null;
let collabUser = null;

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

  // Phase 5: Inline AI Completion
  initInlineCompletion();

  // Phase 6: Plugins marketplace
  loadInstalledPlugins();

  // Phase 7: Debugger
  initDebugger();

  // Phase 8: Workspace history
  loadWorkspaceHistory();

  // Phase 9: GitHub status
  loadGithubStatus();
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

// ═══════════════════════════════════════════════════
// PHASE 5 — Inline AI Code Completion
// ═══════════════════════════════════════════════════
function initInlineCompletion() {
  if (!window.monaco) return;
  const badge = document.createElement('div');
  badge.className = 'completion-loading-badge';
  badge.textContent = '⚡ AI Completing…';
  document.body.appendChild(badge);

  completionProvider = monaco.languages.registerInlineCompletionsProvider('*', {
    provideInlineCompletions: async (model, position) => {
      const offset = model.getOffsetAt(position);
      const fullText = model.getValue();
      const prefix = fullText.slice(0, offset);
      const suffix = fullText.slice(offset);
      const language = model.getLanguageId();

      return new Promise(resolve => {
        clearTimeout(completionDebounce);
        completionDebounce = setTimeout(async () => {
          badge.classList.add('visible');
          try {
            const res = await fetch('/api/ai/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prefix, suffix, language })
            });
            const data = await res.json();
            badge.classList.remove('visible');
            if (!data.completion) return resolve({ items: [] });
            resolve({
              items: [{
                insertText: data.completion,
                range: {
                  startLineNumber: position.lineNumber,
                  startColumn: position.column,
                  endLineNumber: position.lineNumber,
                  endColumn: position.column
                }
              }]
            });
          } catch {
            badge.classList.remove('visible');
            resolve({ items: [] });
          }
        }, 900);
      });
    },
    freeInlineCompletions: () => {}
  });
}

// ═══════════════════════════════════════════════════
// PHASE 6 — Plugin / Extension SDK
// ═══════════════════════════════════════════════════
function loadInstalledPlugins() {
  fetch('/api/plugins/list')
    .then(r => r.json())
    .then(({ plugins }) => {
      const list = document.getElementById('installed-plugins-list');
      if (!list) return;
      if (!plugins.length) {
        list.innerHTML = '<div class="empty-state">No plugins installed.</div>';
        return;
      }
      list.innerHTML = plugins.map(p => `
        <div class="extension-card">
          <div class="ext-details">
            <h4>${p.name}</h4>
            <p>${p.description || 'No description.'}</p>
            <small>v${p.version}</small>
          </div>
          <button class="ext-action btn-uninstall" data-plugin-id="${p.id}">Uninstall</button>
        </div>
      `).join('');
      list.querySelectorAll('.btn-uninstall').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pluginId;
          fetch('/api/plugins/uninstall', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
          }).then(() => loadInstalledPlugins());
        });
      });
    })
    .catch(() => {});
}

function installPlugin(id, name, description, version) {
  fetch('/api/plugins/install', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, name, description, version, entryPoint: 'index.js' })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) loadInstalledPlugins();
  });
}

// Wire up marketplace Install buttons
document.querySelectorAll('.ext-action.btn-primary-sm').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.extension-card');
    const name = card.querySelector('h4')?.textContent || 'plugin';
    const desc = card.querySelector('p')?.textContent || '';
    const ver  = card.querySelector('small')?.textContent?.replace(/v/, '') || '1.0.0';
    const id   = name.toLowerCase().replace(/\s+/g, '-');
    btn.textContent = 'Installing…';
    btn.disabled = true;
    installPlugin(id, name, desc, ver);
  });
});

// ═══════════════════════════════════════════════════
// PHASE 7 — Integrated Debugger
// ═══════════════════════════════════════════════════
function initDebugger() {
  const runBtn   = document.getElementById('debug-run-btn');
  const startBtn = document.getElementById('debug-start-btn');
  const stopBtn  = document.getElementById('debug-stop-btn');
  const fileEl   = document.getElementById('debug-active-file');
  const statusDot= document.getElementById('debug-status-dot');
  const statusTxt= document.getElementById('debug-status-text');
  const output   = document.getElementById('debug-output-box');

  function appendDebugLine(text, type = '') {
    if (!output) return;
    const line = document.createElement('div');
    line.className = `debug-output-line ${type}`;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }

  function setDebugStatus(state, text) {
    if (statusDot) { statusDot.className = `debug-status-dot ${state}`; }
    if (statusTxt) statusTxt.textContent = text;
    if (stopBtn) stopBtn.disabled = state !== 'running';
    if (runBtn)  runBtn.disabled  = state === 'running';
    if (startBtn) startBtn.disabled = state === 'running';
  }

  if (runBtn) {
    runBtn.addEventListener('click', () => {
      if (!activeFilePath) { alert('Open a file in the editor first.'); return; }
      if (!activeFilePath.endsWith('.js')) { alert('Run only supports .js files currently.'); return; }
      if (output) output.innerHTML = '';
      appendDebugLine(`▶ Running: ${activeFilePath}`, 'system');
      setDebugStatus('running', `Running ${activeFilePath}…`);

      fetch('/api/debug/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: activeFilePath })
      })
      .then(r => r.json())
      .then(data => {
        if (data.stdout) data.stdout.split('\n').filter(Boolean).forEach(l => appendDebugLine(l, 'stdout'));
        if (data.stderr) data.stderr.split('\n').filter(Boolean).forEach(l => appendDebugLine(l, 'stderr'));
        appendDebugLine(`Process exited with code ${data.exitCode}`, 'system');
        setDebugStatus(data.exitCode === 0 ? '' : 'error',
          data.exitCode === 0 ? 'Run completed successfully' : `Exited with code ${data.exitCode}`);
      })
      .catch(err => {
        appendDebugLine(`Error: ${err.message}`, 'stderr');
        setDebugStatus('error', 'Run failed');
      });
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (!activeFilePath || !activeFilePath.endsWith('.js')) { alert('Open a .js file to debug.'); return; }
      if (output) output.innerHTML = '';
      appendDebugLine(`🐛 Debugger attached: ${activeFilePath}`, 'system');
      appendDebugLine('Listening on ws://127.0.0.1:9229 — Open chrome://inspect to connect DevTools', 'system');
      setDebugStatus('running', 'Debugger active — chrome://inspect to connect');
      fetch('/api/debug/start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: activeFilePath })
      }).catch(() => setDebugStatus('error', 'Failed to start debugger'));
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', () => {
      fetch('/api/debug/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .then(() => {
          appendDebugLine('⏹ Process stopped.', 'system');
          setDebugStatus('', 'Debugger idle');
        });
    });
  }

  // Update debug file label when active file changes
  const origOpenFile = window.openFile;
  if (origOpenFile && fileEl) {
    const _orig = window.openFile;
    window.openFile = function(id) {
      _orig(id);
      setTimeout(() => { if (fileEl && activeFilePath) fileEl.textContent = activeFilePath; }, 100);
    };
  }
}

// ═══════════════════════════════════════════════════
// PHASE 8 — Multi-Project Workspace Manager
// ═══════════════════════════════════════════════════
function loadWorkspaceHistory() {
  fetch('/api/workspace/history')
    .then(r => r.json())
    .then(({ history, current }) => {
      const list = document.getElementById('workspace-history-list');
      if (!list) return;
      if (!history.length) { list.innerHTML = '<div class="empty-state">No recent workspaces.</div>'; return; }
      list.innerHTML = history.map(ws => `
        <div class="workspace-item ${ws.path === current ? 'active-ws' : ''}" data-path="${ws.path}">
          <span class="ws-name">${ws.name}</span>
          <span class="ws-path">${ws.path}</span>
          <span class="ws-time">${ws.path === current ? '● Active' : new Date(ws.lastOpened).toLocaleDateString()}</span>
        </div>
      `).join('');
      list.querySelectorAll('.workspace-item').forEach(item => {
        item.addEventListener('click', () => {
          const wPath = item.dataset.path;
          if (!wPath) return;
          fetch('/api/workspace/switch', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ workspacePath: wPath })
          })
          .then(r => r.json())
          .then(data => {
            if (data.success) {
              document.getElementById('project-name').textContent = data.name;
              loadWorkspace();
              loadGitStatus();
              loadWorkspaceHistory();
            }
          });
        });
      });
    }).catch(() => {});
}

// Wire Open Folder button
document.addEventListener('DOMContentLoaded', () => {
  const openWsBtn = document.getElementById('open-workspace-btn');
  const wsPathInput = document.getElementById('new-workspace-path');
  if (openWsBtn && wsPathInput) {
    openWsBtn.addEventListener('click', () => {
      const p = wsPathInput.value.trim();
      if (!p) return;
      fetch('/api/workspace/add', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspacePath: p })
      }).then(() => {
        fetch('/api/workspace/switch', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ workspacePath: p })
        })
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            wsPathInput.value = '';
            document.getElementById('project-name').textContent = data.name;
            loadWorkspace(); loadGitStatus(); loadWorkspaceHistory();
          } else alert('Could not switch: ' + (data.error || 'Unknown error'));
        });
      });
    });
  }
});

// ═══════════════════════════════════════════════════
// PHASE 9 — GitHub Cloud Sync
// ═══════════════════════════════════════════════════
function loadGithubStatus() {
  fetch('/api/github/status')
    .then(r => r.json())
    .then(data => {
      const label = document.getElementById('github-status-label');
      const tokenForm = document.getElementById('github-token-form');
      const reposSection = document.getElementById('github-repos-section');
      if (data.connected) {
        if (label) label.textContent = 'Connected ✓';
        if (tokenForm) tokenForm.style.display = 'none';
        if (reposSection) reposSection.style.display = 'block';
        loadGithubRepos();
      } else {
        if (label) label.textContent = 'Not Connected';
        if (tokenForm) tokenForm.style.display = 'block';
        if (reposSection) reposSection.style.display = 'none';
      }
    }).catch(() => {});
}

function loadGithubRepos() {
  const list = document.getElementById('github-repos-list');
  if (!list) return;
  list.innerHTML = '<div class="empty-state">Loading repositories…</div>';
  fetch('/api/github/repos')
    .then(r => r.json())
    .then(data => {
      if (data.error) { list.innerHTML = `<div class="empty-state">${data.error}</div>`; return; }
      list.innerHTML = data.repos.map(r => `
        <div class="github-repo-item" data-url="${r.url}">
          <span class="github-repo-name">${r.name}</span>
          ${r.private ? '<span class="github-repo-private">PRIVATE</span>' : ''}
        </div>
      `).join('');
      list.querySelectorAll('.github-repo-item').forEach(item => {
        item.addEventListener('click', () => {
          const cloneInput = document.getElementById('github-clone-url');
          if (cloneInput) cloneInput.value = item.dataset.url;
        });
      });
    }).catch(() => { list.innerHTML = '<div class="empty-state">Failed to load repos.</div>'; });
}

document.addEventListener('DOMContentLoaded', () => {
  const connectBtn = document.getElementById('github-connect-btn');
  const tokenInput = document.getElementById('github-token-input');
  if (connectBtn && tokenInput) {
    connectBtn.addEventListener('click', () => {
      const token = tokenInput.value.trim();
      if (!token) return;
      connectBtn.textContent = 'Connecting…';
      fetch('/api/github/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      }).then(() => { tokenInput.value = ''; loadGithubStatus(); });
    });
  }

  const cloneBtn = document.getElementById('github-clone-btn');
  const cloneUrl = document.getElementById('github-clone-url');
  if (cloneBtn && cloneUrl) {
    cloneBtn.addEventListener('click', () => {
      const url = cloneUrl.value.trim();
      if (!url) return;
      cloneBtn.textContent = 'Cloning…';
      cloneBtn.disabled = true;
      fetch('/api/github/clone', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      .then(r => r.json())
      .then(data => {
        cloneBtn.textContent = 'Clone Repository';
        cloneBtn.disabled = false;
        if (data.success) { alert(`Cloned to: ${data.path}`); loadWorkspace(); }
        else alert('Clone failed: ' + data.error);
      });
    });
  }

  const pushBtn = document.getElementById('github-push-btn');
  if (pushBtn) {
    pushBtn.addEventListener('click', () => {
      const msg = prompt('Commit message:', 'Nexus IDE commit');
      if (!msg) return;
      pushBtn.textContent = 'Pushing…';
      pushBtn.disabled = true;
      fetch('/api/github/push', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      })
      .then(r => r.json())
      .then(data => {
        pushBtn.textContent = 'Push Changes';
        pushBtn.disabled = false;
        if (data.success) alert('Pushed successfully!\n' + data.output);
        else alert('Push failed: ' + data.error);
      });
    });
  }
});

// ═══════════════════════════════════════════════════
// PHASE 10 — Real-Time Collaboration
// ═══════════════════════════════════════════════════
function joinCollabSession(room, user) {
  if (collabWS) { try { collabWS.close(); } catch {} }
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  collabWS = new WebSocket(`${proto}//${location.host}/api/collab?room=${encodeURIComponent(room)}&user=${encodeURIComponent(user)}`);
  collabRoom = room;
  collabUser = user;

  const statusDot  = document.getElementById('collab-status-dot');
  const statusText = document.getElementById('collab-status-text');
  const aiDot      = document.getElementById('collab-ai-dot');
  const aiStatus   = document.getElementById('collab-ai-status');
  const leaveBtn   = document.getElementById('collab-leave-btn');
  const joinBtn    = document.getElementById('collab-join-btn');
  const badgeEl    = document.getElementById('collab-badge');

  collabWS.onopen = () => {
    if (statusDot)  { statusDot.classList.add('connected'); }
    if (statusText) statusText.textContent = `Connected — #${room}`;
    if (aiDot)   aiDot.classList.add('pulsing');
    if (aiStatus) aiStatus.textContent = `In session #${room} as ${user}`;
    if (leaveBtn) leaveBtn.style.display = 'block';
    if (joinBtn)  joinBtn.style.display  = 'none';
    if (badgeEl)  badgeEl.style.display  = 'block';
    addCollabLogEntry(`You joined room #${room}`, 'join');
  };

  collabWS.onclose = () => {
    if (statusDot)  statusDot.classList.remove('connected');
    if (statusText) statusText.textContent = 'Disconnected';
    if (aiDot)   aiDot.classList.remove('pulsing');
    if (aiStatus) aiStatus.textContent = 'Session ended';
    if (leaveBtn) leaveBtn.style.display = 'none';
    if (joinBtn)  joinBtn.style.display  = 'block';
    if (badgeEl)  badgeEl.style.display  = 'none';
    updatePresenceList([]);
    collabWS = null;
  };

  collabWS.onmessage = (evt) => {
    try {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'user_join') {
        addCollabLogEntry(`${msg.user} joined the session`, 'join');
        updatePresenceList(msg.users || []);
      } else if (msg.type === 'user_leave') {
        addCollabLogEntry(`${msg.user} left the session`, 'leave');
      } else if (msg.type === 'edit') {
        // Apply incoming edits from peers to the editor
        if (msg.filePath === activeFilePath && editor && msg.user !== collabUser) {
          const model = editor.getModel();
          if (model) {
            model.pushEditOperations([], [{
              range: model.getFullModelRange(),
              text: msg.content
            }], () => null);
          }
          addCollabLogEntry(`${msg.user} edited ${msg.filePath}`, 'edit');
        }
      }
    } catch {}
  };

  // Broadcast local editor changes to peers (debounced)
  let collabEditDebounce = null;
  if (editor) {
    editor.onDidChangeModelContent(() => {
      if (!collabWS || collabWS.readyState !== 1) return;
      clearTimeout(collabEditDebounce);
      collabEditDebounce = setTimeout(() => {
        collabWS.send(JSON.stringify({
          type: 'edit',
          filePath: activeFilePath,
          content: editor.getValue()
        }));
      }, 600);
    });
  }
}

function addCollabLogEntry(text, type = '') {
  const log = document.getElementById('collab-log-box');
  if (!log) return;
  const existing = log.querySelector('.muted');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = `collab-log-entry ${type}`;
  const time = new Date().toLocaleTimeString();
  el.textContent = `[${time}] ${text}`;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;

  // Also add to sidebar collab events
  const sidebarEvents = document.getElementById('collab-events');
  if (sidebarEvents) {
    const existing2 = sidebarEvents.querySelector('.muted');
    if (existing2) existing2.remove();
    const el2 = document.createElement('div');
    el2.className = `collab-event-item ${type}`;
    el2.textContent = `[${time}] ${text}`;
    sidebarEvents.prepend(el2);
  }
}

function updatePresenceList(users) {
  const list    = document.getElementById('collab-users-list');
  const aiList  = document.getElementById('collab-presence-list');
  const colors  = ['var(--accent)', 'var(--success)', 'var(--warning)', 'var(--error)', 'var(--accent-secondary)'];

  const renderUser = (u, i) => `
    <div class="collab-user-item">
      <div class="collab-avatar" style="background:${colors[i % colors.length]}">${u.charAt(0).toUpperCase()}</div>
      <span>${u}${u === collabUser ? ' (you)' : ''}</span>
    </div>`;

  const presenceHtml = users.map((u, i) => `
    <div class="presence-user">
      <div class="collab-avatar" style="background:${colors[i % colors.length]}">${u.charAt(0).toUpperCase()}</div>
      <span>${u}</span>
    </div>`).join('');

  if (list) list.innerHTML = users.map(renderUser).join('') || '<div class="empty-state">Only you in this room.</div>';
  if (aiList) aiList.innerHTML = presenceHtml || '<div class="presence-empty">Only you here.</div>';
}

document.addEventListener('DOMContentLoaded', () => {
  const joinBtn  = document.getElementById('collab-join-btn');
  const leaveBtn = document.getElementById('collab-leave-btn');
  const roomIn   = document.getElementById('collab-room-id');
  const userIn   = document.getElementById('collab-username');

  if (joinBtn) {
    joinBtn.addEventListener('click', () => {
      const room = roomIn?.value.trim() || 'default';
      const user = userIn?.value.trim() || `Dev-${Math.floor(Math.random()*1000)}`;
      joinCollabSession(room, user);
    });
  }
  if (leaveBtn) {
    leaveBtn.addEventListener('click', () => {
      if (collabWS) collabWS.close();
    });
  }
});


// ═══════════════════════════════════════════════════
// PHASE 12 — Enterprise Release
// ═══════════════════════════════════════════════════

function initEnterprise() {
  loadEnterpriseLicense();
  loadEnterpriseTeam();
  loadEnterprisePipelines();
  loadEnterpriseAnalytics();
  loadEnterpriseHealth();
  loadEnterpriseSupport();
  trackAnalyticsEvent('session_start');
}

// ── License ──────────────────────────────────────
function loadEnterpriseLicense() {
  fetch('/api/enterprise/license')
    .then(r => r.json())
    .then(data => {
      const badge  = document.getElementById('ent-license-badge');
      const detail = document.getElementById('ent-license-detail');
      if (!badge) return;
      const type = data.licenseType;
      badge.textContent = type.charAt(0).toUpperCase() + type.slice(1);
      badge.className = `license-badge ${type}`;
      if (data.valid && data.licensedTo) {
        detail.textContent = `Licensed to: ${data.licensedTo} · Expires: ${new Date(data.expiresAt).toLocaleDateString()}`;
      } else {
        detail.textContent = 'No active license — community edition';
      }
    }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  // Activate license
  const activateBtn = document.getElementById('ent-activate-btn');
  if (activateBtn) {
    activateBtn.addEventListener('click', () => {
      const key   = document.getElementById('ent-license-key')?.value.trim();
      const email = document.getElementById('ent-license-email')?.value.trim();
      if (!key) return;
      activateBtn.textContent = 'Activating…';
      activateBtn.disabled = true;
      fetch('/api/enterprise/license/activate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, email })
      })
      .then(r => r.json())
      .then(data => {
        activateBtn.textContent = 'Activate License';
        activateBtn.disabled = false;
        if (data.success) {
          alert(`✅ License activated!\nTier: ${data.tier}\nLicensed to: ${data.licensedTo}`);
          loadEnterpriseLicense();
          loadEnterpriseTeam();
        } else {
          alert('❌ ' + (data.error || 'Activation failed'));
        }
      })
      .catch(() => { activateBtn.textContent = 'Activate License'; activateBtn.disabled = false; });
    });
  }
});

// ── Team ──────────────────────────────────────────
function loadEnterpriseTeam() {
  fetch('/api/enterprise/team')
    .then(r => r.json())
    .then(({ members }) => {
      const list = document.getElementById('ent-team-list');
      if (!list) return;
      if (!members.length) { list.innerHTML = '<div class="empty-state">No members yet.</div>'; return; }
      list.innerHTML = members.map(m => `
        <div class="ent-member-card">
          <div class="ent-member-avatar">${m.name.charAt(0).toUpperCase()}</div>
          <div class="ent-member-info">
            <div class="ent-member-name">${m.name}</div>
            <div style="font-size:10px;color:var(--text-muted);">${m.email}</div>
          </div>
          <span class="ent-member-role">${m.role}</span>
          <div class="ent-member-status-dot ${m.status === 'active' ? 'active' : 'invited'}" title="${m.status}"></div>
          <button onclick="removeMember('${m.id}')" style="background:none;border:none;color:var(--error);cursor:pointer;font-size:14px;padding:0 2px;" title="Remove">×</button>
        </div>`).join('');
    }).catch(() => {});
}

window.removeMember = function(id) {
  if (!confirm('Remove this team member?')) return;
  fetch(`/api/enterprise/team/${id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    .then(() => loadEnterpriseTeam());
};

document.addEventListener('DOMContentLoaded', () => {
  const inviteBtn = document.getElementById('ent-invite-btn');
  if (inviteBtn) {
    inviteBtn.addEventListener('click', () => {
      const email = document.getElementById('ent-invite-email')?.value.trim();
      const role  = document.getElementById('ent-invite-role')?.value || 'developer';
      if (!email) return;
      inviteBtn.textContent = 'Inviting…';
      fetch('/api/enterprise/team/invite', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role })
      })
      .then(r => r.json())
      .then(data => {
        inviteBtn.textContent = 'Invite Member';
        if (data.success) { document.getElementById('ent-invite-email').value = ''; loadEnterpriseTeam(); }
        else alert(data.error || 'Invite failed');
      });
    });
  }
});

// ── CI/CD ─────────────────────────────────────────
function loadEnterprisePipelines() {
  fetch('/api/enterprise/cicd')
    .then(r => r.json())
    .then(({ pipelines }) => {
      const list = document.getElementById('ent-pipeline-list');
      if (!list) return;
      if (!pipelines.length) { list.innerHTML = '<div class="empty-state">No pipelines configured.</div>'; return; }
      list.innerHTML = pipelines.map(p => `
        <div class="ent-pipeline-card">
          <div class="ent-pipeline-info">
            <span class="ent-pipeline-name">${p.name}</span>
            <span class="ent-pipeline-provider">${p.provider} · ${p.branch}</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            <span class="ent-pipeline-status ${p.status}">${p.status}</span>
            <button class="ent-trigger-btn" onclick="triggerPipeline('${p.id}')">▶</button>
            <button onclick="deletePipeline('${p.id}')" style="background:none;border:none;color:var(--error);cursor:pointer;font-size:14px;padding:0;" title="Delete">×</button>
          </div>
        </div>`).join('');
    }).catch(() => {});
}

window.triggerPipeline = function(id) {
  fetch(`/api/enterprise/cicd/pipeline/${id}/trigger`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
  }).then(() => loadEnterprisePipelines());
};

window.deletePipeline = function(id) {
  if (!confirm('Delete this pipeline?')) return;
  fetch(`/api/enterprise/cicd/pipeline/${id}`, {
    method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: '{}'
  }).then(() => loadEnterprisePipelines());
};

document.addEventListener('DOMContentLoaded', () => {
  const addPipelineBtn = document.getElementById('ent-add-pipeline-btn');
  if (addPipelineBtn) {
    addPipelineBtn.addEventListener('click', () => {
      const name     = document.getElementById('ent-pipeline-name')?.value.trim();
      const provider = document.getElementById('ent-pipeline-provider')?.value;
      if (!name) return;
      fetch('/api/enterprise/cicd/pipeline', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, provider, branch: 'main' })
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) { document.getElementById('ent-pipeline-name').value = ''; loadEnterprisePipelines(); }
        else alert(data.error || 'Failed to add pipeline');
      });
    });
  }
});

// ── Analytics ─────────────────────────────────────
function loadEnterpriseAnalytics() {
  fetch('/api/enterprise/analytics')
    .then(r => r.json())
    .then(data => {
      const toggle = document.getElementById('ent-analytics-toggle');
      const status = document.getElementById('ent-analytics-status');
      const statsEl= document.getElementById('ent-analytics-stats');
      if (toggle) toggle.checked = data.enabled;
      if (status) status.textContent = data.enabled ? 'Enabled' : 'Disabled';
      if (statsEl && data.enabled) {
        const s = data.summary;
        statsEl.innerHTML = `
          <div class="ent-stat-item"><span class="ent-stat-label">Total Events</span><span>${s.totalEvents}</span></div>
          <div class="ent-stat-item"><span class="ent-stat-label">Files Opened</span><span>${s.filesOpened}</span></div>
          <div class="ent-stat-item"><span class="ent-stat-label">AI Queries</span><span>${s.aiQueries}</span></div>
          <div class="ent-stat-item"><span class="ent-stat-label">Commits</span><span>${s.commits}</span></div>`;
      }
    }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('ent-analytics-toggle');
  if (toggle) {
    toggle.addEventListener('change', () => {
      fetch('/api/enterprise/analytics/toggle', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: toggle.checked })
      }).then(() => loadEnterpriseAnalytics());
    });
  }
});

function trackAnalyticsEvent(type, meta = {}) {
  fetch('/api/enterprise/analytics/event', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, meta })
  }).catch(() => {});
}

// ── Monitoring ────────────────────────────────────
function loadEnterpriseHealth() {
  fetch('/api/enterprise/monitoring/health')
    .then(r => r.json())
    .then(data => {
      const heap   = document.getElementById('ent-heap');
      const rss    = document.getElementById('ent-rss');
      const uptime = document.getElementById('ent-uptime');
      const node   = document.getElementById('ent-node');
      if (heap)   heap.textContent   = `${data.memory.heapUsed} MB`;
      if (rss)    rss.textContent    = `${data.memory.rss} MB`;
      if (uptime) uptime.textContent = data.uptimeHuman;
      if (node)   node.textContent   = data.node;
    }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  const refreshBtn = document.getElementById('ent-refresh-health-btn');
  if (refreshBtn) refreshBtn.addEventListener('click', loadEnterpriseHealth);
  // Auto-refresh health every 30s when enterprise panel is visible
  setInterval(() => {
    const panel = document.getElementById('content-enterprise');
    if (panel && panel.classList.contains('active')) loadEnterpriseHealth();
  }, 30000);
});

// ── Support ───────────────────────────────────────
function loadEnterpriseSupport() {
  fetch('/api/enterprise/support')
    .then(r => r.json())
    .then(data => {
      const el = document.getElementById('ent-support-info');
      if (!el) return;
      const tierLabel = data.tier === 'priority-24/7' ? 'Priority 24/7'
                      : data.tier === 'business-hours' ? 'Business Hours'
                      : 'Community';
      el.textContent = `${tierLabel} · SLA: ${data.sla}`;
      if (data.tier === 'priority-24/7') el.className = 'ent-support-badge priority';
      else if (data.tier === 'business-hours') el.className = 'ent-support-badge business';
    }).catch(() => {});
}

// ── Init hook ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initEnterprise();
  // Track file opens for analytics
  const origOpenFile = window.openFileFromTree;
  if (origOpenFile) {
    window.openFileFromTree = function(...args) {
      trackAnalyticsEvent('file_open', { file: args[0] });
      return origOpenFile(...args);
    };
  }
});
