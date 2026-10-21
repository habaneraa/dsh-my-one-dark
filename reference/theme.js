// Apply One Dark Pro darker Markdown colors to rendered message content.
(function boot() {
  if (!document.documentElement) {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
    return;
  }

  var VERSION = 12;
  var STATE_KEY = '__codexTheme';
  var STYLE_ID = 'codex-theme-style';
  var previous = window[STATE_KEY];

  if (previous?.installed) {
    if ((previous.v || 0) >= VERSION) return;
    try { previous.destroy?.(); } catch (e) {}
  }

  var style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    (document.head || document.documentElement).appendChild(style);
  }
  style.textContent = `
:root[data-theme="dark"] {
  --color-background-text-selection: #67769660 !important;
}
:root[data-theme="dark"] [data-app-action-sidebar-thread-selected="true"] {
  background-color: #2c313a !important;
}
:root[data-theme="dark"] [data-app-action-sidebar-thread-selected="true"] [data-thread-title-trigger] {
  color: #d7dae0 !important;
}
[data-markdown-text-style] h1,
[data-markdown-text-style] h2,
[data-markdown-text-style] h3,
[data-markdown-text-style] h4,
[data-markdown-text-style] h5,
[data-markdown-text-style] h6 {
  color: #e06c75 !important;
}
[data-markdown-text-style] blockquote {
  color: #5c6370 !important;
}
[data-markdown-text-style] strong,
[data-markdown-text-style] b {
  color: #d19a66 !important;
}
[data-markdown-text-style] em,
[data-markdown-text-style] i {
  color: #c678dd !important;
}
[data-markdown-text-style] [data-markdown-copy="inline-code"] {
  color: #98c379 !important;
}
:root[data-theme="dark"] [data-markdown-text-style] [data-markdown-copy="code-block"] {
  background-color: #2c313c !important;
  border-color: #3e4452 !important;
}
[data-markdown-text-style] code[class*="CodeContent"] {
  color: #abb2bf !important;
}
[data-markdown-text-style] code[class*="CodeContent"] .hljs-comment { color: #7f848e !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-keyword { color: #c678dd !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-string { color: #98c379 !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-number,
[data-markdown-text-style] code[class*="CodeContent"] .hljs-literal { color: #d19a66 !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-title.function_ { color: #61afef !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-built_in { color: #56b6c2 !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-title.class_,
[data-markdown-text-style] code[class*="CodeContent"] .hljs-type { color: #e5c07b !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-property { color: #e06c75 !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-attr { color: #d19a66 !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-variable.language_ { color: #e5c07b !important; }
[data-markdown-text-style] code[class*="CodeContent"] .hljs-variable:not(.language_) { color: #e06c75 !important; }
[data-markdown-text-style] a[href] [data-appearance="inline-mention"] {
  color: #61afef !important;
}
[data-markdown-text-style] a[href]:not([data-testid="chatgpt-citation"]) {
  color: #c678dd !important;
}
[data-markdown-text-style] li::marker {
  color: #e5c07b !important;
}
`;

  var state = { installed: true, v: VERSION };
  window[STATE_KEY] = state;

  state.destroy = function () {
    try { style.remove(); } catch (e) {}
    if (window[STATE_KEY] === state) window[STATE_KEY] = undefined;
  };
})();
