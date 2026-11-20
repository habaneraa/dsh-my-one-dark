// DSH Desktop 0.2.2-rc.5. Use data hooks where possible, and CSS-module
// semantic class fragments only where the host provides no data hook.
export const MARKDOWN = 'div:is([class^="_markdown_"], [class*=" _markdown_"])';
const DARK = 'body[data-ds-dark-theme]';
const md = DARK + ' ' + MARKDOWN;
const rule = (selector, declarations) => `${selector} { ${declarations} }`;

export const THEME_CSS = [
  '/* One Dark Pro Darker: source literals live in the owned --odpd-* token layer. */',
  // Some host components consume locally rebound primitives, not body-level alias tokens.
  rule(DARK, 'color-scheme: dark; --color-background-text-selection: var(--odpd-selection);'),
  rule(`${DARK} ::selection`, 'background-color: var(--odpd-selection) !important;'),
  // Windows frame/titlebar already consume sidebar-fill; no hashed titlebar selector needed.
  // This direct-child hook identifies the resident conversation header, not tool/card headers.
  rule(`${DARK} header:has(> [data-conversation-header-leading])`, 'background-color: var(--odpd-chrome);'),
  // The absolute panel stays mounted at full width when collapsed; only its dock children
  // slide/hide. NEVER paint this wrapper (even when open: that would break the slide animation).
  // Rebind the token only: actual dock/browser surfaces own their visibility and background.
  // Dedicated document-preview surfaces keep their separate alias; iframe content is independent.
  rule(`${DARK} [data-rightbar-col]`, 'background-color: var(--odpd-chrome);'),
  rule(`${DARK} [data-sidebar-right-panel]`, '--dsw-alias-bg-base: var(--odpd-chrome);'),
  // The settings modal fills its own panel from layer-2. Upstream gives widgets/sidebars
  // #1e2227, while list selection is #2c313a; without this split the selected nav row and
  // the panel share one fill and the focus box reads as a repeated background.
  rule(`${DARK} [data-shortcut-modal="settings"]`, 'background-color: var(--odpd-chrome);'),
  rule(`${DARK} [data-row-key^="session:"][aria-selected="true"]`, 'background-color: var(--odpd-selected-thread) !important;'),
  rule(`${DARK} [data-row-key^="session:"][aria-selected="true"] > [class*="_title"]`, 'color: var(--odpd-selected-thread-text) !important;'),
  rule(`${DARK} [role="treeitem"][aria-selected="true"][class*="_searchResultRow"]`, 'background-color: var(--odpd-selected-thread) !important;'),
  rule(`${DARK} [role="treeitem"][aria-selected="true"] [class*="_searchResultTitle"]`, 'color: var(--odpd-selected-thread-text) !important;'),
  rule(`${md} :is(h1, h2, h3, h4, h5, h6)`, 'color: var(--odpd-heading) !important;'),
  // TextMate's quiet quote ink is too low-contrast for rendered paragraphs.
  rule(`${md} blockquote`, 'color: var(--odpd-muted-ink); background-color: var(--odpd-quote-background); border-left-color: var(--odpd-quote-border);'),
  rule(`${md} :is(strong, b)`, 'color: var(--odpd-strong) !important;'),
  rule(`${md} :is(em, i)`, 'color: var(--odpd-emphasis) !important;'),
  rule(`${md} :not(pre) > code`, 'color: var(--odpd-inline-code) !important;'),
  // DSH has no default code-block border: supply a 1px stroke so the specified source border is visible.
  rule(`${DARK} .md-code-block`, 'background-color: var(--odpd-code-background) !important; border: 1px solid var(--odpd-code-border) !important;'),
  rule(`${DARK} .md-code-block [data-code-block-banner]`, 'background-color: var(--odpd-code-background) !important; border-color: var(--odpd-code-border) !important;'),
  rule(`${DARK} .md-code-block [data-code-block-content]`, 'background-color: var(--odpd-code-background) !important;'),
  rule(`${DARK} .md-code-block pre, ${DARK} .md-code-block pre > code`, 'color: var(--odpd-code-foreground) !important; background-color: var(--odpd-code-background) !important;'),
  // Do not set span colors globally: Shiki's per-token inline variable references must survive.
  rule(`${md} a[href]`, 'color: var(--odpd-link) !important;'),
  rule(`${md} :is([class^="_fileMention_"], [class*=" _fileMention_"])`, 'color: var(--odpd-mention) !important;'),
  rule(`${md} a[href] [data-ref-chip]`, 'color: var(--odpd-mention) !important;'),
  rule(`${md} li::marker`, 'color: var(--odpd-marker) !important;'),
  rule(`${DARK} :is([data-ref-chip="file"], [data-ref-chip="folder"])`, 'color: var(--odpd-mention) !important;'),
  rule(`${DARK} [data-ref-chip="skill"]`, 'color: var(--odpd-skill) !important;'),
  // Fine-grained Highlight.js selectors are intentionally NOT copied: DSH emits Shiki categories.
].join('\n') + '\n';
