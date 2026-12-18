// Sidebar-only CSS: layout density, session states and the footer arrangement.
// Kept apart from src/styles.mjs so the sidebar layer can be migrated on its own.
const DARK = 'body[data-ds-dark-theme]';
const rule = (selector, declarations) => `${DARK} ${selector} { ${declarations} }`;
const sessionRow = '[data-row-key^="session:"]';
const sessionTitle = '> :is([class$="_title"], [class*="_title "])';
const wideRoot = ':is([class$="_root"], [class*="_root "]):not([class*="_collapsed "])';

// Lucide SquarePen, 16px grid, 1.6px round stroke; rendered through a CSS mask so
// the original host button and its event bindings stay untouched.
const SQUAREPEN = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/></svg>',
);
const maskUrl = `url("${SQUAREPEN}")`;

export const SIDEBAR_CSS = [
  '/* One Dark Pro Darker sidebar: density, state colors and footer actions. */',
  // Session rows: compact height and the four visual states.
  rule(sessionRow, 'height: 27px; border-radius: var(--dsw-radius-md); transition: background-color 100ms ease, color 100ms ease;'),
  rule(`${sessionRow}:hover:not([class*="_menuOpen"]):not([class*="_archived"])`, 'background-color: var(--odpd-session-hover) !important;'),
  rule(`${sessionRow}:hover:not([class*="_menuOpen"]):not([class*="_archived"]) ${sessionTitle}`, 'color: var(--odpd-session-hover-text) !important;'),
  rule(`${sessionRow}[aria-selected="true"]:not([class*="_menuOpen"])`, 'background-color: var(--odpd-session-selected) !important;'),
  rule(`${sessionRow}[aria-selected="true"]:not([class*="_menuOpen"]) ${sessionTitle}`, 'color: var(--odpd-session-selected-text) !important;'),
  rule(`${sessionRow}[aria-selected="true"]:hover:not([class*="_menuOpen"]):not([class*="_archived"])`, 'background-color: var(--odpd-session-selected-hover) !important;'),
  rule(`${sessionRow}[aria-selected="true"]:hover:not([class*="_menuOpen"]):not([class*="_archived"]) ${sessionTitle}`, 'color: var(--odpd-session-selected-hover-text) !important;'),
  rule(`${sessionRow}[class*="_menuOpen"]`, 'background-color: var(--odpd-session-menu-open) !important; box-shadow: inset 0 0 0 1px var(--odpd-session-menu-border) !important;'),
  rule(`${sessionRow}[class*="_menuOpen"] ${sessionTitle}`, 'color: var(--odpd-session-menu-open-text) !important;'),
  rule(`${sessionRow}[aria-selected="true"][class*="_menuOpen"]`, 'background-color: var(--odpd-session-selected-hover) !important;'),
  rule(`${sessionRow}[aria-selected="true"][class*="_menuOpen"] ${sessionTitle}`, 'color: var(--odpd-session-selected-hover-text) !important;'),
  // Search-result rows keep their existing selected colors under the sidebar layer.
  rule('[role="treeitem"][aria-selected="true"][class*="_searchResultRow"]', 'background-color: var(--odpd-selected-thread) !important;'),
  rule('[role="treeitem"][aria-selected="true"] [class*="_searchResultTitle"]', 'color: var(--odpd-selected-thread-text) !important;'),
  // New Session: flatten to the panel-row geometry and use the SquarePen glyph.
  rule(`${wideRoot} [data-slot="sidebar.session.action"] button`, 'height: 32px; min-height: 32px; padding: 5px calc(var(--dsh-sidebar-row-padding) - var(--dsh-sidebar-paint-inset)); border: 0; border-inline: var(--dsh-sidebar-paint-inset) solid transparent; border-radius: var(--dsw-radius-md); background: transparent; background-clip: padding-box; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 400; line-height: 22px; justify-content: flex-start; gap: var(--dsh-sidebar-label-gap); text-align: left;'),
  rule(`${wideRoot} [data-slot="sidebar.session.action"] button:hover:not(:disabled)`, 'background-color: var(--dsw-alias-interactive-bg-hover) !important;'),
  rule(`${wideRoot} [class*="_newSessionRow"]`, 'margin: 0;'),
  rule(`${wideRoot} [class*="_scrollRegion"]`, 'margin-top: 0;'),
  rule(`${wideRoot} [class*="_scrollArea"]`, 'grid-template-rows: 2px max-content 2px max-content;'),
  rule(`${wideRoot} [class*="_newSessionContent"]`, 'width: auto; flex: 1; justify-content: flex-start; gap: var(--dsh-sidebar-label-gap);'),
  rule('[class*="_newSessionContent"] > svg', 'display: none !important;'),
  rule('[class*="_newSessionContent"]::before', `content: ""; flex: none; display: block; width: 16px; height: 16px; background-color: currentColor; -webkit-mask-image: ${maskUrl}; mask-image: ${maskUrl}; -webkit-mask-position: center; mask-position: center; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-size: 16px 16px; mask-size: 16px 16px;`),
  // Footer: one 48px bar, Settings on the left, the existing More launcher on the right.
  rule(`${wideRoot} [class*="_footArea"]`, 'height: 48px; flex-direction: row; align-items: center; gap: 4px; border-top: 1px solid color-mix(in srgb, var(--odpd-code-border) 70%, transparent); box-sizing: border-box;'),
  rule(`${wideRoot}:has(> [class*="_footArea"])`, 'padding-bottom: 0;'),
  rule(`${wideRoot} [class*="_footArea"] > [class*="_footerActions"]`, 'flex: 1 1 auto; width: auto; min-width: 0; display: flex;'),
  rule(`${wideRoot} [class*="_footArea"] > [class*="_settingsArea"]`, 'flex: none; width: auto; display: flex; justify-content: flex-end; align-items: center;'),
  rule(`${wideRoot} [data-slot="sidebar.settings"] [class*="_triggerRow"]`, 'width: auto; margin: 0; flex: none; gap: 4px;'),
  rule(`${wideRoot} [data-slot="settings.launcher"] [class*="_root"]`, 'flex: none; min-width: 0;'),
  rule(`${wideRoot} [data-slot="settings.launcher"] [class*="_anchor"]`, 'display: inline-flex; width: auto;'),
  rule(`${wideRoot} [data-slot="settings.launcher"] button[aria-haspopup="menu"]`, 'position: relative; width: 32px; height: 32px; min-width: 32px; padding: 0; gap: 0; justify-content: center; border-inline: 0; background-clip: border-box; border-radius: var(--dsw-radius-md);'),
  rule(`${wideRoot} [data-slot="settings.launcher"] button[aria-haspopup="menu"] [class*="_label"]`, 'display: none !important;'),
  rule('.odpd-sidebar-settings', 'position: relative; display: flex; align-items: center; gap: var(--dsh-sidebar-label-gap); width: 100%; flex: 1 1 auto; min-width: 0; height: 32px; box-sizing: border-box; padding: 5px calc(var(--dsh-sidebar-row-padding) - var(--dsh-sidebar-paint-inset)); border: 0; border-inline: var(--dsh-sidebar-paint-inset) solid transparent; border-radius: var(--dsw-radius-md); background: transparent; background-clip: padding-box; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; text-align: left; cursor: pointer;'),
  rule('.odpd-sidebar-settings:hover', 'background-color: var(--dsw-alias-interactive-bg-hover);'),
  rule('.odpd-sidebar-settings:focus-visible', 'outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px;'),
  rule('.odpd-sidebar-settings[data-odpd-wide="false"]', 'width: 36px; height: 36px; flex: none; justify-content: center; padding: 0; gap: 0; border-inline: 0;'),
  rule('.odpd-sidebar-settings[data-odpd-wide="false"] .odpd-sidebar-settings-label', 'display: none;'),
  rule(':is(.odpd-sidebar-settings > svg, .odpd-sidebar-settings-label)', 'flex: none;'),
].join('\n') + '\n';
