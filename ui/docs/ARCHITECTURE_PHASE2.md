# Phase 2: Native Qt6 Desktop Platform Architecture Guide

## Overview
Phase 2 establishes the native C++20 desktop framework in `/ui/` utilizing Qt 6.

## Subsystems Implemented
1. `ThemeEngine`: Modern Dark Glassmorphism QSS generator.
2. `MainWindow`: Main Window lifecycle and application bootstrap host.
3. `ActivityBar`: Primary layout sidebar switcher.
4. `StatusBar`: Workspace, Git branch, and CPU/RAM metrics display.
5. `CommandPalette`: Quick Open file and action search palette.
6. `NotificationCenter`: System and task notification dispatch log.
