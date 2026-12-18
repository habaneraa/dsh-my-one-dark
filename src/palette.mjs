/** One Dark Pro Darker workbench and TextMate colors, mapped to DSH roles. */
export const PACKAGE_ID = '@habaneraa/dsh-my-one-dark';
export const PALETTE = Object.freeze({
  surface: '#23272e', chrome: '#1e2227', input: '#1d1f23', bubble: '#2c313c',
  accent: '#61afef', ink: '#abb2bf', mutedInk: '#9da5b4',
  diffAdded: '#98c379', diffRemoved: '#e06c75', skill: '#c678dd',
  selection: '#67769660', selectedThread: '#2c313a', selectedThreadText: '#d7dae0', raisedSurface: '#323842',
  heading: '#e06c75', quoteBackground: '#2e3440', quoteBorder: '#4b5362', strong: '#d19a66', emphasis: '#c678dd',
  inlineCode: '#98c379', codeBackground: '#2c313c', codeBorder: '#3e4452',
  codeForeground: '#abb2bf', comment: '#7f848e', keyword: '#c678dd',
  string: '#98c379', number: '#d19a66', literal: '#d19a66',
  function: '#61afef', builtIn: '#56b6c2', class: '#e5c07b', type: '#e5c07b',
  property: '#e06c75', attribute: '#d19a66', languageVariable: '#e5c07b', variable: '#e06c75',
  // Rendered links use upstream textLink.foreground, not Markdown source URL syntax.
  mention: '#61afef', link: '#61afef', marker: '#e5c07b',
});

/** Sidebar session-state colors from the interface spec, outside the upstream color table. */
export const SESSION_COLORS = Object.freeze({
  hover: '#292e36', hoverText: '#d7dae0',
  selected: '#263b50', selectedText: '#61afef',
  selectedHover: '#2c465f', selectedHoverText: '#80c2fa',
  menuOpen: '#303844', menuOpenText: '#d7dae0', menuBorder: '#587896',
});

/** Native mappings: recessed chrome/widgets and inputs follow upstream workbench roles. */
export const NATIVE_TOKENS = Object.freeze({
  '--dsw-alias-bg-base': PALETTE.surface,
  '--dsw-alias-bg-document-preview': PALETTE.surface,
  '--dsw-alias-bg-layer-1': PALETTE.chrome,
  '--dsw-alias-bg-layer-2': PALETTE.selectedThread,
  '--dsw-alias-bg-layer-3': PALETTE.raisedSurface,
  '--dsw-specific-sidebar-fill': PALETTE.chrome,
  '--dsw-specific-input-major': PALETTE.input,
  '--dsw-specific-bubble': PALETTE.bubble,
  '--dsw-specific-menu': PALETTE.chrome,
  '--dsw-menu-surface-fill': PALETTE.chrome,
  '--dsw-alias-menu-group-header-fill': PALETTE.chrome,
  '--dsw-alias-tooltip-bg': PALETTE.chrome,
  // Settings hover uses the host-wide interactive alias; preserve it for unselected rows.
  '--dsw-specific-sidebar-nav-item-active': PALETTE.selectedThread,
  '--dsw-specific-sidebar-nav-item-active-accent': PALETTE.selectedThread,
  '--dsw-alias-label-primary': PALETTE.ink,
  '--dsw-alias-label-secondary': `color-mix(in srgb, ${PALETTE.ink}, ${PALETTE.mutedInk})`,
  '--dsw-alias-label-tertiary': PALETTE.mutedInk,
  '--dsw-alias-label-caption': PALETTE.mutedInk,
  // Keep the host's border-l1–l4 opacity ladder; the Markdown code border is separate.
  '--dsw-alias-state-business-primary': PALETTE.accent,
  '--dsw-alias-brand-primary': PALETTE.accent,
  '--dsw-alias-link': PALETTE.link,
  // Native primary fill inherits brand-primary; darken it on hover without changing its ink.
  '--dsw-alias-button-primary-hover': `color-mix(in srgb, ${PALETTE.accent} 85%, ${PALETTE.surface})`,
  '--dsw-alias-button-elevated-fill': PALETTE.selectedThread,
  '--dsw-alias-state-success-primary': PALETTE.diffAdded,
  '--dsw-alias-state-warn-primary': PALETTE.type,
  '--dsw-alias-state-error-primary': PALETTE.diffRemoved,
  '--dsw-alias-markdown-code-block': PALETTE.codeBackground,
  '--dsw-alias-markdown-code-block-banner': PALETTE.codeBackground,
  '--dsw-alias-markdown-inline-code': PALETTE.selectedThread,
  // These are backgrounds, not foregrounds: retain DSH's 20% diff-fill convention.
  '--dsw-alias-code-diff-added': `color-mix(in srgb, ${PALETTE.diffAdded} 20%, transparent)`,
  '--dsw-alias-code-diff-deleted': `color-mix(in srgb, ${PALETTE.diffRemoved} 20%, transparent)`,
  '--dsw-alias-file-diff-added-marker': PALETTE.diffAdded,
  '--dsw-alias-file-diff-deleted-marker': PALETTE.diffRemoved,
  '--dsw-alias-file-diff-added-bg': `color-mix(in srgb, ${PALETTE.diffAdded} 20%, ${PALETTE.surface})`,
  '--dsw-alias-file-diff-deleted-bg': `color-mix(in srgb, ${PALETTE.diffRemoved} 20%, ${PALETTE.surface})`,
  '--dsw-alias-file-diff-added-gutter': PALETTE.surface,
  '--dsw-alias-file-diff-deleted-gutter': PALETTE.surface,
  '--dsw-alias-bg-document-selection': PALETTE.selection,
  '--dsw-alias-scrollbar-bg-l2': PALETTE.codeBorder,
  '--dsw-alias-scrollbar-hover-l2': PALETTE.comment,
  '--dsw-static-neutral-850': PALETTE.selectedThread,
  '--dsw-static-neutral-800': PALETTE.codeBorder,
  '--shiki-foreground': PALETTE.codeForeground,
  '--shiki-background': PALETTE.codeBackground,
  // Keep comments below code ink while maintaining 4.5:1 on this code surface.
  '--shiki-token-comment': `color-mix(in srgb, ${PALETTE.mutedInk} 70%, ${PALETTE.comment})`,
  '--shiki-token-string': PALETTE.string,
  '--shiki-token-string-expression': PALETTE.string,
  '--shiki-token-keyword': PALETTE.keyword,
  '--shiki-token-constant': PALETTE.number,
  '--shiki-token-function': PALETTE.function,
  '--shiki-token-parameter': PALETTE.variable,
  '--shiki-token-punctuation': PALETTE.ink,
  '--shiki-token-link': PALETTE.link,
});

export const CUSTOM_TOKENS = Object.freeze(Object.fromEntries(
  Object.entries(PALETTE).map(([role, value]) => ['--odpd-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value]),
));
export const SESSION_TOKENS = Object.freeze(Object.fromEntries(
  Object.entries(SESSION_COLORS).map(([role, value]) => ['--odpd-session-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value]),
));
// The bundled Shiki theme generator emits these, but ui-theme does not declare defaults.
// Kept separate so host-declaration validation cannot falsely certify renderer-only names.
export const HIGHLIGHTER_EXTENSIONS = Object.freeze({
  '--shiki-token-inserted': PALETTE.diffAdded,
  '--shiki-token-deleted': PALETTE.diffRemoved,
});
export const DARK_TOKENS = Object.freeze({ ...NATIVE_TOKENS, ...HIGHLIGHTER_EXTENSIONS, ...CUSTOM_TOKENS, ...SESSION_TOKENS });
/** The layer exists only in dark mode; pair shape is mandatory in ThemeRuntime. */
export const TOKEN_PAIRS = Object.freeze(Object.fromEntries(
  Object.entries(DARK_TOKENS).map(([name, value]) => [name, Object.freeze({ light: value, dark: value })]),
));
