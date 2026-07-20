import React, { useEffect } from 'react';
import { TitleBar, ActivityBar, Sidebar, WorkspaceArea, BottomPanel, RightPanel, StatusBar, Toast, ThemeService, ShortcutService, useNotificationStore } from '@nexus/ui';

export const App: React.FC = () => {
  const notifications = useNotificationStore((s) => s.notifications);
  const dismissNotification = useNotificationStore((s) => s.dismissNotification);

  useEffect(() => {
    // Initialise Theme and Keyboard Shortcuts
    ThemeService.init();
    ShortcutService.init();

    return () => {
      ShortcutService.destroy();
    };
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-nexus-bg-app select-none text-nexus-text-normal font-sans">
      {/* 1. Window Title Bar */}
      <TitleBar />

      {/* 2. Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden w-full relative">
        {/* Leftmost Activity Bar */}
        <ActivityBar />

        {/* Resizable Sidebar */}
        <Sidebar />

        {/* Central Workspace area with editing tabs + Bottom resizable panel */}
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
          <div className="flex-1 flex overflow-hidden relative">
            <WorkspaceArea />
          </div>
          <BottomPanel />
        </div>

        {/* Right Collapsible Panel (AI Assistant/Collab) */}
        <RightPanel />
      </div>

      {/* 3. Status Bar */}
      <StatusBar />

      {/* 4. Overlay Toast Notifications */}
      <div className="absolute bottom-10 right-4 z-50 flex flex-col gap-2 max-h-[80vh] overflow-y-auto pointer-events-none select-none">
        {notifications.map((n) => (
          <div key={n.id} className="pointer-events-auto">
            <Toast
              id={n.id}
              kind={n.kind}
              title={n.title}
              message={n.message}
              action={n.action}
              onDismiss={dismissNotification}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
