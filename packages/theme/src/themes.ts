/**
 * @nexus/theme — Theme Types & Built-in Themes
 *
 * Defines the complete theme token system for Nexus IDE.
 * Every color in the UI is driven by a token — never a hard-coded value.
 */

// ─── Token System ─────────────────────────────────────────────────────────────

/**
 * The complete set of design tokens for a Nexus IDE theme.
 * Tokens are organized by semantic role, not by visual appearance.
 */
export interface IThemeTokens {
  // ── Base Colors ──
  background: {
    primary: string;      // Main editor background
    secondary: string;    // Sidebar / panel background
    tertiary: string;     // Status bar / title bar
    overlay: string;      // Modal / popup background
    input: string;        // Input field background
    hover: string;        // Hover state background
    active: string;       // Active/selected item background
    selection: string;    // Text selection background
  };

  foreground: {
    primary: string;      // Main text
    secondary: string;    // Muted / dimmed text
    tertiary: string;     // Placeholder / hint text
    inverse: string;      // Text on accent backgrounds
    link: string;         // Hyperlink text
    disabled: string;     // Disabled element text
  };

  border: {
    default: string;      // Standard borders
    subtle: string;       // Very light hairline borders
    focus: string;        // Focus ring border
    error: string;        // Error state border
  };

  accent: {
    primary: string;      // Brand / primary accent (buttons, highlights)
    secondary: string;    // Secondary accent
    muted: string;        // Muted version of primary
  };

  // ── Semantic Colors ──
  semantic: {
    info: string;
    infoBackground: string;
    success: string;
    successBackground: string;
    warning: string;
    warningBackground: string;
    error: string;
    errorBackground: string;
  };

  // ── Syntax Highlighting ──
  syntax: {
    keyword: string;
    string: string;
    number: string;
    comment: string;
    operator: string;
    function: string;
    variable: string;
    type: string;
    constant: string;
    punctuation: string;
    tag: string;
    attribute: string;
    regexp: string;
  };

  // ── Git Decorations ──
  git: {
    added: string;
    modified: string;
    deleted: string;
    untracked: string;
    conflicting: string;
    ignored: string;
  };

  // ── Terminal Colors ──
  terminal: {
    background: string;
    foreground: string;
    cursor: string;
    black: string;
    red: string;
    green: string;
    yellow: string;
    blue: string;
    magenta: string;
    cyan: string;
    white: string;
    brightBlack: string;
    brightRed: string;
    brightGreen: string;
    brightYellow: string;
    brightBlue: string;
    brightMagenta: string;
    brightCyan: string;
    brightWhite: string;
  };

  // ── Typography ──
  typography: {
    fontFamilyUI: string;
    fontFamilyMono: string;
    fontSizeXS: string;
    fontSizeSM: string;
    fontSizeMD: string;
    fontSizeLG: string;
    fontSizeXL: string;
    fontWeightNormal: string;
    fontWeightMedium: string;
    fontWeightBold: string;
    lineHeightNormal: string;
    lineHeightRelaxed: string;
  };

  // ── Spacing ──
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };

  // ── Radius ──
  radius: {
    sm: string;
    md: string;
    lg: string;
    full: string;
  };

  // ── Shadows ──
  shadow: {
    sm: string;
    md: string;
    lg: string;
    overlay: string;
  };

  // ── Transitions ──
  transition: {
    fast: string;
    normal: string;
    slow: string;
  };
}

// ─── Theme Descriptor ─────────────────────────────────────────────────────────

export interface ITheme {
  id: string;
  name: string;
  description: string;
  author: string;
  kind: 'dark' | 'light' | 'high-contrast';
  tokens: IThemeTokens;
}

// ─── Nexus Dark (Default Theme) ───────────────────────────────────────────────

export const NEXUS_DARK_THEME: ITheme = {
  id: 'nexus-dark',
  name: 'Nexus Dark',
  description: 'The default dark theme for Nexus IDE — deep blues with vibrant accents',
  author: 'Nexus Team',
  kind: 'dark',
  tokens: {
    background: {
      primary:   '#0d1117',
      secondary: '#161b22',
      tertiary:  '#21262d',
      overlay:   '#1c2128',
      input:     '#0d1117',
      hover:     '#1f2937',
      active:    '#1d4ed8',
      selection: '#1d4ed833',
    },
    foreground: {
      primary:   '#e6edf3',
      secondary: '#8b949e',
      tertiary:  '#484f58',
      inverse:   '#ffffff',
      link:      '#58a6ff',
      disabled:  '#484f58',
    },
    border: {
      default: '#30363d',
      subtle:  '#21262d',
      focus:   '#388bfd',
      error:   '#f85149',
    },
    accent: {
      primary:   '#1d4ed8',
      secondary: '#7c3aed',
      muted:     '#1d4ed820',
    },
    semantic: {
      info:              '#58a6ff',
      infoBackground:    '#0c2d6b',
      success:           '#3fb950',
      successBackground: '#0a2a14',
      warning:           '#d29922',
      warningBackground: '#2e1f00',
      error:             '#f85149',
      errorBackground:   '#3b0f0e',
    },
    syntax: {
      keyword:     '#ff7b72',
      string:      '#a5d6ff',
      number:      '#79c0ff',
      comment:     '#8b949e',
      operator:    '#c9d1d9',
      function:    '#d2a8ff',
      variable:    '#ffa657',
      type:        '#79c0ff',
      constant:    '#79c0ff',
      punctuation: '#c9d1d9',
      tag:         '#7ee787',
      attribute:   '#79c0ff',
      regexp:      '#7ee787',
    },
    git: {
      added:       '#3fb950',
      modified:    '#d29922',
      deleted:     '#f85149',
      untracked:   '#58a6ff',
      conflicting: '#b08800',
      ignored:     '#484f58',
    },
    terminal: {
      background:    '#0d1117',
      foreground:    '#c9d1d9',
      cursor:        '#e6edf3',
      black:         '#484f58',
      red:           '#ff7b72',
      green:         '#3fb950',
      yellow:        '#d29922',
      blue:          '#58a6ff',
      magenta:       '#bc8cff',
      cyan:          '#39c5cf',
      white:         '#b1bac4',
      brightBlack:   '#6e7681',
      brightRed:     '#ffa198',
      brightGreen:   '#56d364',
      brightYellow:  '#e3b341',
      brightBlue:    '#79c0ff',
      brightMagenta: '#d2a8ff',
      brightCyan:    '#56d4dd',
      brightWhite:   '#f0f6fc',
    },
    typography: {
      fontFamilyUI:    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontFamilyMono:  "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSizeXS:      '11px',
      fontSizeSM:      '12px',
      fontSizeMD:      '13px',
      fontSizeLG:      '15px',
      fontSizeXL:      '18px',
      fontWeightNormal: '400',
      fontWeightMedium: '500',
      fontWeightBold:   '700',
      lineHeightNormal:  '1.5',
      lineHeightRelaxed: '1.75',
    },
    spacing: {
      xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '24px', xxl: '32px',
    },
    radius: {
      sm: '4px', md: '6px', lg: '10px', full: '9999px',
    },
    shadow: {
      sm:      '0 1px 3px rgba(0,0,0,0.4)',
      md:      '0 4px 12px rgba(0,0,0,0.5)',
      lg:      '0 8px 30px rgba(0,0,0,0.6)',
      overlay: '0 16px 50px rgba(0,0,0,0.8)',
    },
    transition: {
      fast:   '80ms ease',
      normal: '160ms ease',
      slow:   '320ms ease',
    },
  },
};

// ─── Nexus Light Theme ────────────────────────────────────────────────────────

export const NEXUS_LIGHT_THEME: ITheme = {
  id: 'nexus-light',
  name: 'Nexus Light',
  description: 'A crisp, clean light theme for Nexus IDE',
  author: 'Nexus Team',
  kind: 'light',
  tokens: {
    background: {
      primary:   '#ffffff',
      secondary: '#f6f8fa',
      tertiary:  '#eaeef2',
      overlay:   '#ffffff',
      input:     '#f6f8fa',
      hover:     '#eaeef2',
      active:    '#dbeafe',
      selection: '#1d4ed820',
    },
    foreground: {
      primary:   '#1c2128',
      secondary: '#57606a',
      tertiary:  '#8c959f',
      inverse:   '#ffffff',
      link:      '#0969da',
      disabled:  '#8c959f',
    },
    border: {
      default: '#d0d7de',
      subtle:  '#eaeef2',
      focus:   '#0969da',
      error:   '#cf222e',
    },
    accent: {
      primary:   '#0969da',
      secondary: '#8250df',
      muted:     '#0969da20',
    },
    semantic: {
      info:              '#0969da',
      infoBackground:    '#ddf4ff',
      success:           '#1a7f37',
      successBackground: '#dafbe1',
      warning:           '#9a6700',
      warningBackground: '#fff8c5',
      error:             '#cf222e',
      errorBackground:   '#ffebe9',
    },
    syntax: {
      keyword:     '#cf222e',
      string:      '#0a3069',
      number:      '#0550ae',
      comment:     '#57606a',
      operator:    '#1c2128',
      function:    '#8250df',
      variable:    '#e16d24',
      type:        '#0550ae',
      constant:    '#0550ae',
      punctuation: '#1c2128',
      tag:         '#116329',
      attribute:   '#0550ae',
      regexp:      '#116329',
    },
    git: {
      added:       '#1a7f37',
      modified:    '#9a6700',
      deleted:     '#cf222e',
      untracked:   '#0969da',
      conflicting: '#b08800',
      ignored:     '#8c959f',
    },
    terminal: {
      background:    '#ffffff',
      foreground:    '#1c2128',
      cursor:        '#1c2128',
      black:         '#24292f',
      red:           '#cf222e',
      green:         '#1a7f37',
      yellow:        '#9a6700',
      blue:          '#0969da',
      magenta:       '#8250df',
      cyan:          '#0598bc',
      white:         '#6e7781',
      brightBlack:   '#57606a',
      brightRed:     '#a40e26',
      brightGreen:   '#116329',
      brightYellow:  '#7d4e00',
      brightBlue:    '#0756b6',
      brightMagenta: '#6e40c9',
      brightCyan:    '#06759a',
      brightWhite:   '#8c959f',
    },
    typography: {
      fontFamilyUI:    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontFamilyMono:  "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSizeXS:      '11px',
      fontSizeSM:      '12px',
      fontSizeMD:      '13px',
      fontSizeLG:      '15px',
      fontSizeXL:      '18px',
      fontWeightNormal: '400',
      fontWeightMedium: '500',
      fontWeightBold:   '700',
      lineHeightNormal:  '1.5',
      lineHeightRelaxed: '1.75',
    },
    spacing: {
      xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '24px', xxl: '32px',
    },
    radius: {
      sm: '4px', md: '6px', lg: '10px', full: '9999px',
    },
    shadow: {
      sm:      '0 1px 3px rgba(0,0,0,0.12)',
      md:      '0 4px 12px rgba(0,0,0,0.15)',
      lg:      '0 8px 30px rgba(0,0,0,0.2)',
      overlay: '0 16px 50px rgba(0,0,0,0.25)',
    },
    transition: {
      fast:   '80ms ease',
      normal: '160ms ease',
      slow:   '320ms ease',
    },
  },
};

/** All built-in themes keyed by ID. */
export const BUILT_IN_THEMES: Record<string, ITheme> = {
  [NEXUS_DARK_THEME.id]:  NEXUS_DARK_THEME,
  [NEXUS_LIGHT_THEME.id]: NEXUS_LIGHT_THEME,
};
