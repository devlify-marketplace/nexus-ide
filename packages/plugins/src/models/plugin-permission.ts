/**
 * @nexus/plugins — Plugin Permissions & Categories
 *
 * Every sensitive API surface is protected by a declared permission.
 * Users must approve sensitive permissions before a plugin is activated.
 */

// ─── Categories ───────────────────────────────────────────────────────────────

export type PluginCategory =
  | 'language'
  | 'theme'
  | 'icon-pack'
  | 'formatter'
  | 'linter'
  | 'debugger'
  | 'ai'
  | 'ai-model'
  | 'ai-agent'
  | 'scm'
  | 'keybindings'
  | 'snippets'
  | 'templates'
  | 'productivity'
  | 'database'
  | 'cloud'
  | 'devops'
  | 'testing'
  | 'collaboration'
  | 'deployment'
  | 'build'
  | 'voice'
  | 'accessibility'
  | 'educational'
  | 'other';

// ─── Permissions ──────────────────────────────────────────────────────────────

export type PluginPermission =
  // File System
  | 'filesystem.read'
  | 'filesystem.write'
  | 'filesystem.delete'
  | 'filesystem.watch'
  // Workspace
  | 'workspace.read'
  | 'workspace.write'
  | 'workspace.config'
  // Editor
  | 'editor.commands'
  | 'editor.decorations'
  | 'editor.completions'
  | 'editor.hover'
  | 'editor.diagnostics'
  | 'editor.format'
  | 'editor.refactor'
  | 'editor.inlayHints'
  | 'editor.codeActions'
  // Terminal
  | 'terminal.spawn'
  | 'terminal.write'
  | 'terminal.read'
  // Git
  | 'git.read'
  | 'git.write'
  | 'git.status'
  // Debugger
  | 'debugger.attach'
  | 'debugger.control'
  // Network
  | 'network.http'
  | 'network.websocket'
  | 'network.external'
  // Settings
  | 'settings.read'
  | 'settings.write'
  // Notifications
  | 'notifications.send'
  // AI
  | 'ai.prompt'
  | 'ai.memory'
  | 'ai.agents'
  | 'ai.models'
  | 'ai.tools'
  | 'ai.workflows'
  // Authentication
  | 'auth.read'
  | 'auth.oauth'
  // Cloud
  | 'cloud.deploy'
  | 'cloud.storage'
  // Voice
  | 'voice.record'
  | 'voice.synthesize'
  // Process
  | 'process.spawn'
  | 'process.signal'
  // Storage
  | 'storage.local'
  | 'storage.encrypted'
  // Inter-plugin
  | 'plugins.communicate'
  | 'plugins.registry';

// ─── Permission Metadata ──────────────────────────────────────────────────────

export interface IPermissionDescriptor {
  permission: PluginPermission;
  label: string;
  description: string;
  /** Whether the user must explicitly approve this before activation */
  requiresApproval: boolean;
  /** Risk level for UX badge */
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Human-readable descriptions for all permissions (used in marketplace & prompt UI).
 */
export const PERMISSION_DESCRIPTORS: Record<PluginPermission, IPermissionDescriptor> = {
  'filesystem.read':      { permission: 'filesystem.read',      label: 'Read Files',           description: 'Read files from your workspace and filesystem',        requiresApproval: false, riskLevel: 'low' },
  'filesystem.write':     { permission: 'filesystem.write',     label: 'Write Files',          description: 'Create and modify files on your filesystem',           requiresApproval: true,  riskLevel: 'medium' },
  'filesystem.delete':    { permission: 'filesystem.delete',    label: 'Delete Files',         description: 'Delete files from your filesystem',                    requiresApproval: true,  riskLevel: 'high' },
  'filesystem.watch':     { permission: 'filesystem.watch',     label: 'Watch Files',          description: 'Watch files for changes',                             requiresApproval: false, riskLevel: 'low' },
  'workspace.read':       { permission: 'workspace.read',       label: 'Read Workspace',       description: 'Read workspace structure and metadata',               requiresApproval: false, riskLevel: 'low' },
  'workspace.write':      { permission: 'workspace.write',      label: 'Modify Workspace',     description: 'Modify workspace configuration',                      requiresApproval: true,  riskLevel: 'medium' },
  'workspace.config':     { permission: 'workspace.config',     label: 'Workspace Config',     description: 'Read/write workspace .nexus config',                  requiresApproval: false, riskLevel: 'low' },
  'editor.commands':      { permission: 'editor.commands',      label: 'Editor Commands',      description: 'Register and execute editor commands',                requiresApproval: false, riskLevel: 'low' },
  'editor.decorations':   { permission: 'editor.decorations',   label: 'Editor Decorations',   description: 'Add visual decorations to the editor',                requiresApproval: false, riskLevel: 'low' },
  'editor.completions':   { permission: 'editor.completions',   label: 'Code Completions',     description: 'Provide code completion suggestions',                 requiresApproval: false, riskLevel: 'low' },
  'editor.hover':         { permission: 'editor.hover',         label: 'Hover Info',           description: 'Provide hover information in the editor',             requiresApproval: false, riskLevel: 'low' },
  'editor.diagnostics':   { permission: 'editor.diagnostics',   label: 'Diagnostics',          description: 'Provide error and warning diagnostics',               requiresApproval: false, riskLevel: 'low' },
  'editor.format':        { permission: 'editor.format',        label: 'Format Code',          description: 'Format source code documents',                        requiresApproval: false, riskLevel: 'low' },
  'editor.refactor':      { permission: 'editor.refactor',      label: 'Refactor Code',        description: 'Perform code refactoring operations',                 requiresApproval: false, riskLevel: 'medium' },
  'editor.inlayHints':    { permission: 'editor.inlayHints',    label: 'Inlay Hints',          description: 'Add inlay hints to the editor',                       requiresApproval: false, riskLevel: 'low' },
  'editor.codeActions':   { permission: 'editor.codeActions',   label: 'Code Actions',         description: 'Provide quick-fix and code actions',                  requiresApproval: false, riskLevel: 'low' },
  'terminal.spawn':       { permission: 'terminal.spawn',       label: 'Spawn Terminal',       description: 'Create and manage terminal processes',                requiresApproval: true,  riskLevel: 'high' },
  'terminal.write':       { permission: 'terminal.write',       label: 'Write to Terminal',    description: 'Send input to terminal sessions',                     requiresApproval: true,  riskLevel: 'high' },
  'terminal.read':        { permission: 'terminal.read',        label: 'Read Terminal Output', description: 'Read output from terminal sessions',                  requiresApproval: false, riskLevel: 'medium' },
  'git.read':             { permission: 'git.read',             label: 'Read Git',             description: 'Read git history, status, and diffs',                requiresApproval: false, riskLevel: 'low' },
  'git.write':            { permission: 'git.write',            label: 'Write Git',            description: 'Create commits, branches, and push changes',          requiresApproval: true,  riskLevel: 'high' },
  'git.status':           { permission: 'git.status',           label: 'Git Status',           description: 'Check git repository status',                         requiresApproval: false, riskLevel: 'low' },
  'debugger.attach':      { permission: 'debugger.attach',      label: 'Attach Debugger',      description: 'Attach to running processes for debugging',            requiresApproval: true,  riskLevel: 'high' },
  'debugger.control':     { permission: 'debugger.control',     label: 'Control Debugger',     description: 'Control debug session (step, pause, continue)',        requiresApproval: true,  riskLevel: 'high' },
  'network.http':         { permission: 'network.http',         label: 'HTTP Requests',        description: 'Make HTTP/HTTPS requests to external services',       requiresApproval: true,  riskLevel: 'high' },
  'network.websocket':    { permission: 'network.websocket',    label: 'WebSockets',           description: 'Open WebSocket connections',                          requiresApproval: true,  riskLevel: 'high' },
  'network.external':     { permission: 'network.external',     label: 'External Network',     description: 'Access external network resources',                   requiresApproval: true,  riskLevel: 'critical' },
  'settings.read':        { permission: 'settings.read',        label: 'Read Settings',        description: 'Read IDE and workspace settings',                     requiresApproval: false, riskLevel: 'low' },
  'settings.write':       { permission: 'settings.write',       label: 'Write Settings',       description: 'Modify IDE and workspace settings',                   requiresApproval: true,  riskLevel: 'medium' },
  'notifications.send':   { permission: 'notifications.send',   label: 'Send Notifications',   description: 'Display notifications to the user',                   requiresApproval: false, riskLevel: 'low' },
  'ai.prompt':            { permission: 'ai.prompt',            label: 'AI Prompting',         description: 'Send prompts to AI models',                           requiresApproval: false, riskLevel: 'medium' },
  'ai.memory':            { permission: 'ai.memory',            label: 'AI Memory',            description: 'Read and write to AI long-term memory',               requiresApproval: true,  riskLevel: 'medium' },
  'ai.agents':            { permission: 'ai.agents',            label: 'AI Agents',            description: 'Register and invoke AI agents',                       requiresApproval: true,  riskLevel: 'medium' },
  'ai.models':            { permission: 'ai.models',            label: 'AI Models',            description: 'Register custom AI model providers',                  requiresApproval: true,  riskLevel: 'medium' },
  'ai.tools':             { permission: 'ai.tools',             label: 'AI Tools',             description: 'Register tools available to AI agents',               requiresApproval: false, riskLevel: 'low' },
  'ai.workflows':         { permission: 'ai.workflows',         label: 'AI Workflows',         description: 'Create and manage AI workflows',                      requiresApproval: false, riskLevel: 'low' },
  'auth.read':            { permission: 'auth.read',            label: 'Read Auth Tokens',     description: 'Read stored authentication credentials',              requiresApproval: true,  riskLevel: 'critical' },
  'auth.oauth':           { permission: 'auth.oauth',           label: 'OAuth Flow',           description: 'Initiate OAuth authentication flows',                 requiresApproval: true,  riskLevel: 'high' },
  'cloud.deploy':         { permission: 'cloud.deploy',         label: 'Cloud Deploy',         description: 'Deploy resources to cloud platforms',                 requiresApproval: true,  riskLevel: 'critical' },
  'cloud.storage':        { permission: 'cloud.storage',        label: 'Cloud Storage',        description: 'Access cloud storage services',                       requiresApproval: true,  riskLevel: 'high' },
  'voice.record':         { permission: 'voice.record',         label: 'Voice Recording',      description: 'Record audio from the microphone',                    requiresApproval: true,  riskLevel: 'critical' },
  'voice.synthesize':     { permission: 'voice.synthesize',     label: 'Voice Synthesis',      description: 'Synthesize speech audio output',                      requiresApproval: false, riskLevel: 'low' },
  'process.spawn':        { permission: 'process.spawn',        label: 'Spawn Processes',      description: 'Spawn system processes',                              requiresApproval: true,  riskLevel: 'critical' },
  'process.signal':       { permission: 'process.signal',       label: 'Send Process Signals', description: 'Send signals to system processes',                    requiresApproval: true,  riskLevel: 'high' },
  'storage.local':        { permission: 'storage.local',        label: 'Local Storage',        description: 'Persist data in local plugin storage',               requiresApproval: false, riskLevel: 'low' },
  'storage.encrypted':    { permission: 'storage.encrypted',    label: 'Encrypted Storage',    description: 'Store secrets in encrypted vault',                    requiresApproval: true,  riskLevel: 'medium' },
  'plugins.communicate':  { permission: 'plugins.communicate',  label: 'Plugin Communication', description: 'Send messages to other installed plugins',            requiresApproval: false, riskLevel: 'low' },
  'plugins.registry':     { permission: 'plugins.registry',     label: 'Plugin Registry',      description: 'Access the plugin registry',                          requiresApproval: false, riskLevel: 'low' },
};

/** Returns true if the permission requires explicit user approval */
export function requiresUserApproval(permission: PluginPermission): boolean {
  return PERMISSION_DESCRIPTORS[permission]?.requiresApproval ?? true;
}

/** Returns the risk level for a given permission */
export function getPermissionRisk(permission: PluginPermission): 'low' | 'medium' | 'high' | 'critical' {
  return PERMISSION_DESCRIPTORS[permission]?.riskLevel ?? 'high';
}
