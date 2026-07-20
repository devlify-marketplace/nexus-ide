import { create } from 'zustand';

export interface ITerminalSession {
  id: string;
  title: string;
  lines: string[];
}

export interface ITerminalStore {
  sessions: ITerminalSession[];
  activeSessionId: string | null;
  
  // Actions
  setSessions: (sessions: ITerminalSession[]) => void;
  setActiveSessionId: (id: string | null) => void;
  addSession: (s: ITerminalSession) => void;
  removeSession: (id: string) => void;
  addLines: (id: string, lines: string[]) => void;
}

export const useTerminalStore = create<ITerminalStore>((set) => ({
  sessions: [],
  activeSessionId: null,
  
  setSessions: (sessions) => set({ sessions }),
  setActiveSessionId: (activeSessionId) => set({ activeSessionId }),
  addSession: (s) => set((state) => ({
    sessions: [...state.sessions, s],
    activeSessionId: state.activeSessionId ? state.activeSessionId : s.id,
  })),
  removeSession: (id) => set((state) => {
    const nextSessions = state.sessions.filter((s) => s.id !== id);
    let nextActive = state.activeSessionId;
    if (nextActive === id) {
      nextActive = nextSessions.length > 0 ? nextSessions[0].id : null;
    }
    return { sessions: nextSessions, activeSessionId: nextActive };
  }),
  addLines: (id, lines) => set((state) => ({
    sessions: state.sessions.map((s) =>
      s.id === id ? { ...s, lines: [...s.lines, ...lines] } : s
    ),
  })),
}));
