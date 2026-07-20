/**
 * @nexus/ui — Component Abstractions
 *
 * Renderer-agnostic UI contracts for Nexus IDE.
 * Phase 1: type definitions and layout geometry.
 * Phase 2: concrete React/Svelte/Lit implementations.
 */

// ─── Layout ───────────────────────────────────────────────────────────────────

export interface IDimensions {
  width: number;
  height: number;
}

export interface IPoint {
  x: number;
  y: number;
}

export interface IRect extends IPoint, IDimensions {}

// ─── UI Panel Types ───────────────────────────────────────────────────────────

export type PanelId =
  | 'explorer' | 'search' | 'git' | 'debug' | 'extensions'
  | 'terminal' | 'output' | 'problems' | 'ai-chat';

export interface IPanel {
  id: PanelId;
  title: string;
  icon: string;
  visible: boolean;
  order: number;
}

// ─── Layout State ─────────────────────────────────────────────────────────────

export interface ILayoutState {
  activityBarVisible: boolean;
  sidebarVisible: boolean;
  sidebarWidth: number;
  activeSidebarPanel: PanelId | null;
  panelVisible: boolean;
  panelHeight: number;
  activePanelId: PanelId | null;
  statusBarVisible: boolean;
  zenMode: boolean;
}

export const DEFAULT_LAYOUT_STATE: ILayoutState = {
  activityBarVisible: true,
  sidebarVisible: true,
  sidebarWidth: 260,
  activeSidebarPanel: 'explorer',
  panelVisible: true,
  panelHeight: 220,
  activePanelId: 'terminal',
  statusBarVisible: true,
  zenMode: false,
};

// ─── View Model Contracts ─────────────────────────────────────────────────────

/** Contract for any UI component that renders the layout. */
export interface ILayoutRenderer {
  setLayout(state: ILayoutState): void;
  toggleSidebar(): void;
  togglePanel(): void;
  toggleZenMode(): void;
  resize(dimensions: IDimensions): void;
}
