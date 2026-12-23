import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { posix, resolve } from 'node:path';
import vm from 'node:vm';
import { PACKAGE_ID, PALETTE, NATIVE_TOKENS, TOKEN_PAIRS, SESSION_COLORS, SESSION_TOKENS } from '../src/palette.mjs';
import { THEME_CSS } from '../src/styles.mjs';
import { SIDEBAR_CSS } from '../src/sidebar-styles.mjs';
import { installColorLayer, installStyles } from '../src/runtime.mjs';
import { registerSidebar } from '../src/sidebar.mjs';
import { build } from '../tools/build.mjs';
import { meetsMinimum, parseArchiveArg, verifyMarkdownSelectors } from '../tools/verify.mjs';
const text = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
test('manifest accepts DSH 0.2.3-alpha and later releases including prereleases', async () => {
  const range = JSON.parse(await text('package.json')).engines.dsh;
  assert.equal(range, '>=0.2.3-alpha');
  for (const version of [
    '0.2.3-alpha', '0.2.3-alpha.1', '0.2.3-alpha.3', '0.2.3-beta', '0.2.3',
    '0.2.99', '0.3.0-alpha.1', '0.3.0-beta', '0.3.0-rc', '0.3.0-rc.0',
    '0.3.0-rc.1', '0.3.0-rc.1.0', '0.3.0-rc.2', '0.3.0-rc.10',
    '0.3.0-rc.beta', '0.3.0', '0.3.0+build', '0.3.1-alpha.1',
    '0.3.1', '0.4.0-alpha.1', '0.4.0-beta.1', '0.4.0', '1.0.0-alpha', '1.0.0', '2.0.0',
  ]) assert.ok(meetsMinimum(version, range), version);
  for (const version of [
    '0.2.2', '0.2.3-0', '0.2.3-a',
  ]) assert.ok(!meetsMinimum(version, range), version);
  assert.ok(!meetsMinimum('0.2.3-rc.1', '>=0.2.3'));
  assert.ok(meetsMinimum('0.2.4-alpha.1', '>=0.2.3'));
  assert.throws(() => meetsMinimum('0.2.3', '^0.2.3'), /minimum version range/);
});
test('release archive arguments reject malformed input', () => {
  assert.equal(parseArchiveArg([]), undefined);
  assert.deepEqual(parseArchiveArg(['--dsh-dir', '.']), { path: resolve('.'), directory: true });
  assert.deepEqual(parseArchiveArg(['--dsh-asar', 'app.asar']), { path: resolve('app.asar'), directory: false });
  for (const args of [['--dsh-dir'], ['--dsh-asar'], ['--other', 'x'], ['--dsh-dir', '--release']]) {
    assert.throws(() => parseArchiveArg(args), /Expected --dsh-asar/);
  }
});
const upstream = async () => JSON.parse(await text('reference/one-dark-pro-darker.json'));
const rgb = hex => hex.slice(1).match(/../g).map(byte => parseInt(byte, 16) / 255);
const mix = (a, b, weight) => rgb(a).map((channel, i) => channel * weight + rgb(b)[i] * (1 - weight));
const luminance = channels => channels
  .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  .reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (foreground, background) => {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

function harness(scheme = 'dark') {
  const listeners = new Set();
  const layers = new Map();
  let generation = 0, calls = 0;
  const snapshot = () => ({ active: { colorScheme: scheme, tokens: Object.assign({}, ...layers.values()) } });
  const publish = () => { if (++calls > 100) throw new Error('recursive theme/change'); const current = snapshot(); for (const fn of [...listeners]) fn(current); };
  return {
    layers, listeners, get calls() { return calls; },
    theme: {
      getTheme: snapshot,
      overrideTokens(source, pairs) {
        const token = ++generation;
        const values = Object.fromEntries(Object.entries(pairs).map(([key, value]) => [key, value[scheme]]));
        const layer = Object.assign(values, {});
        Object.defineProperty(layer, '__generation', { value: token });
        layers.delete(source); layers.set(source, layer); publish();
        return () => { if (layers.get(source) !== layer) return; layers.delete(source); publish(); };
      },
    },
    on(event, fn) { assert.equal(event, 'theme/change'); listeners.add(fn); return () => listeners.delete(fn); },
    setScheme(value) { scheme = value; publish(); },
    snapshot,
  };
}

function withCapturedMicrotasks(run) {
  const original = globalThis.queueMicrotask;
  const pending = [];
  globalThis.queueMicrotask = task => pending.push(task);
  try { return run(pending); } finally { globalThis.queueMicrotask = original; }
}

test('selection, text and code surfaces follow pinned One Dark Pro workbench colors', async () => {
  const { source, colors } = await upstream();
  assert.match(source, /^https:\/\/github\.com\/Binaryify\/OneDark-Pro\/blob\/[0-9a-f]{40}\/themes\/OneDark-Pro-darker\.json$/);
  assert.equal(PALETTE.ink, colors['editor.foreground']);
  assert.equal(PALETTE.accent, colors['agentsChatInput.focusBorder']);
  assert.equal(PALETTE.selection, colors['editor.selectionBackground']);
  assert.equal(PALETTE.selectedThread, colors['list.activeSelectionBackground']);
  assert.equal(PALETTE.selectedThreadText, colors['list.activeSelectionForeground']);
  assert.equal(PALETTE.codeBackground, colors['editor.lineHighlightBackground']);
  assert.equal(PALETTE.codeForeground, colors['editor.foreground']);
  assert.equal(PALETTE.codeBorder, colors['panel.border']);
});

test('every color literal is present in the upstream design reference', async () => {
  const reference = await upstream();
  const colors = new Set([...Object.values(reference.colors), ...Object.values(reference.scopes)]);
  for (const [key, value] of Object.entries(PALETTE)) assert.ok(colors.has(value), key + ' lacks source provenance');
  for (const value of Object.values(NATIVE_TOKENS)) {
    for (const color of value.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) ?? []) assert.ok(colors.has(color.toLowerCase()), value + ' lacks provenance');
  }
});

test('Markdown and syntax colors follow upstream TextMate scopes', async () => {
  const { scopes } = await upstream();
  const roles = {
    heading: 'markup.heading', strong: 'markup.bold',
    emphasis: 'markup.italic', inlineCode: 'markup.inline.raw.markdown', marker: 'punctuation.definition.list.begin.markdown',
    comment: 'comment', keyword: 'keyword', string: 'string', number: 'constant.numeric', literal: 'constant',
    function: 'entity.name.function', builtIn: 'support.function', class: 'entity.name.type.class', type: 'entity.name.type',
    property: 'meta.property.object', attribute: 'entity.other.attribute-name', languageVariable: 'variable.language',
    variable: 'variable', diffAdded: 'markup.inserted.diff', diffRemoved: 'markup.deleted.diff', skill: 'keyword',
  };
  for (const [role, scope] of Object.entries(roles)) assert.equal(PALETTE[role], scopes[scope], role);
});

test('surface hierarchy follows upstream workbench roles without flattening content into chrome', async () => {
  const { colors } = await upstream();
  assert.equal(PALETTE.surface, colors['editor.background']);
  assert.equal(PALETTE.chrome, colors['sideBar.background']);
  assert.equal(PALETTE.chrome, colors['editorGroupHeader.tabsBackground']);
  assert.equal(PALETTE.chrome, colors['editorWidget.background']);
  assert.equal(PALETTE.input, colors['input.background']);
  assert.equal(PALETTE.input, colors['agentsChatInput.background']);
  assert.equal(PALETTE.bubble, colors['chat.requestBackground']);
  for (const name of ['--dsw-alias-bg-base', '--dsw-alias-bg-document-preview']) assert.equal(NATIVE_TOKENS[name], PALETTE.surface);
  for (const name of ['--dsw-specific-sidebar-fill', '--dsw-alias-bg-layer-1', '--dsw-specific-menu', '--dsw-menu-surface-fill', '--dsw-alias-menu-group-header-fill', '--dsw-alias-tooltip-bg']) assert.equal(NATIVE_TOKENS[name], PALETTE.chrome, name);
  assert.equal(NATIVE_TOKENS['--dsw-specific-input-major'], PALETTE.input);
  assert.equal(NATIVE_TOKENS['--dsw-specific-bubble'], PALETTE.bubble);
  assert.notEqual(PALETTE.surface, PALETTE.chrome);
  assert.notEqual(PALETTE.input, PALETTE.chrome);
  assert.notEqual(PALETTE.input, PALETTE.bubble);
  assert.equal(NATIVE_TOKENS['--dsw-alias-bg-layer-2'], PALETTE.selectedThread);
  assert.equal(NATIVE_TOKENS['--dsw-alias-bg-layer-3'], colors['list.focusBackground']);
  assert.ok(luminance(rgb(PALETTE.raisedSurface)) > luminance(rgb(PALETTE.selectedThread)));
  for (const level of [1, 2, 3, 4]) assert.ok(!(`--dsw-alias-border-l${level}` in TOKEN_PAIRS), 'preserve native border strengths');
});

test('secondary text, rendered quotes and code comments stay readable on their surfaces', async () => {
  const { colors } = await upstream();
  const { ink, mutedInk, surface, raisedSurface, codeBackground, comment, quoteBackground, quoteBorder } = PALETTE;
  assert.equal(mutedInk, colors['statusBar.foreground']);
  assert.equal(quoteBackground, colors['textBlockQuote.background']);
  assert.equal(quoteBorder, colors['textBlockQuote.border']);
  assert.equal(NATIVE_TOKENS['--dsw-alias-label-secondary'], `color-mix(in srgb, ${ink}, ${mutedInk})`);
  assert.equal(NATIVE_TOKENS['--dsw-alias-label-tertiary'], mutedInk);
  assert.equal(NATIVE_TOKENS['--dsw-alias-label-caption'], mutedInk);
  assert.equal(NATIVE_TOKENS['--shiki-token-comment'], `color-mix(in srgb, ${mutedInk} 70%, ${comment})`);
  for (const fill of [surface, raisedSurface, quoteBackground]) assert.ok(contrast(rgb(mutedInk), rgb(fill)) >= 4.5);
  assert.ok(contrast(mix(mutedInk, comment, 0.7), rgb(codeBackground)) >= 4.5);
  assert.ok(THEME_CSS.includes('blockquote { color: var(--odpd-muted-ink); background-color: var(--odpd-quote-background); border-left-color: var(--odpd-quote-border); }'));
});

test('native primary buttons distinguish hover without taking over send or keyboard focus', () => {
  const { accent, surface } = PALETTE;
  assert.equal(NATIVE_TOKENS['--dsw-alias-brand-primary'], accent);
  assert.equal(NATIVE_TOKENS['--dsw-alias-button-primary-hover'], `color-mix(in srgb, ${accent} 85%, ${surface})`);
  assert.ok(contrast(rgb(accent), mix(accent, surface, 0.85)) > 1.2);
  assert.ok(contrast(rgb('#0f1115'), mix(accent, surface, 0.85)) >= 4.5, 'host primary button ink');
  for (const name of ['--dsw-alias-button-info-fill', '--dsw-alias-button-info-hover', '--dsw-focus-ring-color']) {
    assert.ok(!(name in TOKEN_PAIRS), name);
  }
});

test('region backgrounds use verified hooks, scoped to dark mode without hashed classes', () => {
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme] header:has(> [data-conversation-header-leading]) { background-color: var(--odpd-chrome); }'));
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme] [data-sidebar-right-panel] { --dsw-alias-bg-base: var(--odpd-chrome); }'));
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme] [data-rightbar-col] { background-color: var(--odpd-chrome); }'));
  assert.ok(!/BynINW|Dc7zOa|RlGAzG/.test(THEME_CSS), 'must not depend on build hashes');
  assert.ok(!/body\[data-ds-dark-theme\] header \{/.test(THEME_CSS), 'must not recolor arbitrary tool/Markdown headers');
});

test('code viewer and gutter share the document surface while Markdown keeps its code color', () => {
  assert.equal(NATIVE_TOKENS['--dsw-alias-bg-document-preview'], PALETTE.surface);
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme] [data-code-viewer] { --dsw-alias-bg-base: var(--dsw-alias-bg-document-preview); background-color: var(--dsw-alias-bg-base); }'));
  assert.ok(THEME_CSS.includes('.md-code-block { background-color: var(--odpd-code-background)'));
  assert.ok(!THEME_CSS.includes('.cm-'), 'leave editor internals to the host');
});

test('settings modal surface stays distinct from the selected nav row', () => {
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme] [data-shortcut-modal="settings"] { background-color: var(--odpd-chrome); }'));
  assert.equal(NATIVE_TOKENS['--dsw-specific-sidebar-nav-item-active'], PALETTE.selectedThread);
  assert.notEqual(PALETTE.chrome, PALETTE.selectedThread, 'panel fill must not repeat the selected row fill');
  assert.ok(!('--dsw-specific-sidebar-nav-item-hover' in TOKEN_PAIRS), 'removed host token');
  assert.ok(!('--dsw-alias-interactive-bg-hover' in TOKEN_PAIRS), 'leave shared hover styling to the host');
});

test('retained right panel wrapper never paints over chat in closed, open, or floating states', () => {
  const rules = [...THEME_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const panelRules = rules.filter(([, selector]) => selector.includes('[data-sidebar-right-panel]'));
  assert.equal(panelRules.length, 1, 'no state-dependent wrapper paint that would snap during transitions');
  for (const [, , declarations] of panelRules) {
    const properties = declarations.split(';').map(value => value.trim()).filter(Boolean).map(value => value.split(':')[0].trim());
    assert.deepEqual(properties, ['--dsw-alias-bg-base'], 'retained absolute wrapper must remain transparent and preserve native visibility/geometry');
  }
  for (const [, selector, declarations] of rules.filter(([, selector]) => /data-sidebar-right|data-rightbar-col|data-dockkit/.test(selector))) {
    assert.ok(!/(?:^|;)\s*(?:display|visibility|opacity|transform|translate|pointer-events|position|inset|width|height|overflow|z-index)\s*:/.test(declarations), selector + ' must not change the native panel lifecycle');
  }
});

test('rendered links and mentions use the upstream UI link color', async () => {
  const { colors } = await upstream();
  const link = colors['textLink.foreground'];
  assert.equal(PALETTE.link, link);
  assert.equal(PALETTE.mention, link);
  assert.equal(NATIVE_TOKENS['--dsw-alias-link'], link);
  assert.equal(NATIVE_TOKENS['--shiki-token-link'], link);
  assert.ok(THEME_CSS.includes('a[href] { color: var(--odpd-link) !important; }'));
  assert.equal(PALETTE.keyword, '#c678dd', 'purple remains a syntax/skill role, not the link color');
});

test('generator-only diff variables use exact source addition/removal semantics', () => {
  assert.equal(TOKEN_PAIRS['--shiki-token-inserted'].dark, PALETTE.diffAdded);
  assert.equal(TOKEN_PAIRS['--shiki-token-deleted'].dark, PALETTE.diffRemoved);
  assert.equal(TOKEN_PAIRS['--shiki-token-changed'], undefined, 'source did not specify changed semantics');
  assert.equal(NATIVE_TOKENS['--shiki-token-inserted'], undefined, 'must not misclassify renderer extensions as declared host defaults');
});

test('native token payload uses required pairs and never changes typography', () => {
  for (const [name, pair] of Object.entries(TOKEN_PAIRS)) {
    assert.equal(typeof pair.light, 'string'); assert.equal(pair.light, pair.dark);
    assert.ok(!/font|radius|spacing/.test(name), name);
  }
  assert.equal(NATIVE_TOKENS['--dsw-specific-sidebar-fill'], '#1e2227');
  assert.equal(NATIVE_TOKENS['--shiki-background'], '#2c313c');
});

test('styles target the DSH dark marker and verified semantic hooks', () => {
  assert.ok(THEME_CSS.includes('body[data-ds-dark-theme]'));
  assert.ok(THEME_CSS.includes('[class$="_markdown"]'));
  assert.ok(THEME_CSS.includes('[class$="_fileMention"]'));
  assert.ok(THEME_CSS.includes('[data-row-key^="session:"][aria-selected="true"]'));
  assert.ok(THEME_CSS.includes('.md-code-block'));
  assert.ok(THEME_CSS.includes('[data-code-block-banner]'));
  assert.ok(THEME_CSS.includes('[data-ref-chip="skill"]'));
  assert.ok(!THEME_CSS.includes('[data-markdown-text-style]'));
  assert.ok(!THEME_CSS.includes('[data-app-action-sidebar-thread-selected'));
  assert.ok(!THEME_CSS.includes(':root[data-theme='));
  assert.ok(!/#[\da-f]{6}/i.test(THEME_CSS), 'CSS must consume source tokens');
  for (const line of THEME_CSS.split('\n').filter(line => line.includes('{'))) assert.ok(line.startsWith('body[data-ds-dark-theme]'));
});

test('Markdown contract checks reject the previously shipped hash-suffix selectors', () => {
  const renderer = 'var MarkdownText_module_css_default={"markdown":`build_markdown`,"fileMention":`build_fileMention`};';
  assert.deepEqual(verifyMarkdownSelectors(renderer), { markdown: 'build_markdown', fileMention: 'build_fileMention' });
  const inline = 'Nt={compact:"abc_compact",fileMention:"abc_fileMention",image:"abc_image",markdown:"abc_markdown"}';
  assert.deepEqual(verifyMarkdownSelectors(inline), { markdown: 'abc_markdown', fileMention: 'abc_fileMention' });
  assert.throws(() => verifyMarkdownSelectors(inline.replace('abc_markdown', '_markdown_abc')), /class naming contract changed/);
  // Reproduce the installed 1.2.3 artifact, not just the already-fixed source.
  const stale = THEME_CSS.replaceAll('[class$="_markdown"]', '[class^="_markdown_"]')
    .replaceAll('[class*="_markdown "]', '[class*=" _markdown_"]');
  assert.throws(() => verifyMarkdownSelectors(renderer, stale), /Theme selector does not cover emitted Markdown class/);
  const staleMention = THEME_CSS.replaceAll('[class$="_fileMention"]', '[class^="_fileMention_"]');
  assert.throws(() => verifyMarkdownSelectors(renderer, staleMention), /Theme selector does not cover emitted Markdown class/);
  assert.throws(() => verifyMarkdownSelectors(renderer.replace('build_markdown', '_markdown_build')), /class naming contract changed/);
  assert.throws(() => verifyMarkdownSelectors(''), /Missing Markdown CSS-module class mapping/);
});

test('fine-grained source roles remain preserved without fake Highlight.js selectors', () => {
  assert.equal(PALETTE.builtIn, '#56b6c2');
  assert.equal(PALETTE.type, '#e5c07b');
  assert.equal(PALETTE.property, '#e06c75');
  assert.equal(PALETTE.attribute, '#d19a66');
  assert.ok(!THEME_CSS.includes('.hljs-'));
  assert.ok(!THEME_CSS.includes('CodeContent'));
});

test('dark layer mounts once despite synchronous reentrant theme/change', () => {
  const ctx = harness(); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  assert.equal(ctx.layers.size, 1); assert.equal(ctx.calls, 1); assert.equal(ctx.listeners.size, 1);
  stop(); stop(); assert.equal(ctx.layers.size, 0); assert.equal(ctx.listeners.size, 0);
});

test('light mode is untouched and dark/light transitions leave no layer behind', async () => {
  const ctx = harness('light'); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  assert.equal(ctx.layers.size, 0);
  for (let i = 0; i < 10; i++) {
    ctx.setScheme('dark'); await Promise.resolve(); await Promise.resolve(); assert.equal(ctx.layers.size, 1);
    ctx.setScheme('light'); await Promise.resolve(); await Promise.resolve(); assert.equal(ctx.layers.size, 0);
  }
  stop(); assert.equal(ctx.listeners.size, 0);
});

test('presenters before and after the plugin both receive the final latest snapshot', async () => {
  for (const order of ['before', 'after']) {
    const ctx = harness('light'); let presented;
    const present = snapshot => { presented = snapshot; };
    if (order === 'before') ctx.on('theme/change', present);
    const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
    if (order === 'after') ctx.on('theme/change', present);
    ctx.setScheme('dark'); await Promise.resolve(); await Promise.resolve();
    assert.equal(presented.active.tokens['--dsw-alias-bg-base'], '#23272e', order + ': dark layer not presented');
    ctx.setScheme('light'); await Promise.resolve(); await Promise.resolve();
    assert.equal(presented.active.tokens['--dsw-alias-bg-base'], undefined, order + ': dark layer leaked into light');
    stop();
  }
});

test('coalesced rapid mode changes adopt the latest scheme, not stale event arguments', async () => {
  const ctx = harness('light'); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  ctx.setScheme('dark'); ctx.setScheme('light'); ctx.setScheme('dark');
  await Promise.resolve(); await Promise.resolve(); assert.equal(ctx.layers.size, 1);
  ctx.setScheme('light'); ctx.setScheme('dark'); ctx.setScheme('light');
  await Promise.resolve(); await Promise.resolve(); assert.equal(ctx.layers.size, 0);
  stop();
});

test('disposal cancels an already queued mode change', async () => {
  const ctx = harness('light'); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  ctx.setScheme('dark'); stop(); await Promise.resolve(); await Promise.resolve();
  assert.equal(ctx.layers.size, 0); assert.equal(ctx.listeners.size, 0);
});

test('a failed initial mount releases its theme listener', () => {
  const ctx = harness('dark');
  ctx.theme.overrideTokens = () => { throw new Error('override rejected'); };
  assert.throws(() => installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS), /override rejected/);
  assert.equal(ctx.layers.size, 0); assert.equal(ctx.listeners.size, 0);
});

test('a failed layer install stays retryable on the next theme/change', () => {
  withCapturedMicrotasks(pending => {
    const ctx = harness('light'); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
    const override = ctx.theme.overrideTokens.bind(ctx.theme);
    let fail = true;
    ctx.theme.overrideTokens = (...args) => {
      if (fail) { fail = false; throw new Error('override rejected'); }
      return override(...args);
    };
    ctx.setScheme('dark');
    assert.throws(() => pending.shift()(), /override rejected/);
    assert.equal(ctx.layers.size, 0); assert.equal(ctx.listeners.size, 1);
    ctx.setScheme('dark');
    pending.shift()();
    assert.equal(ctx.layers.size, 1);
    pending.shift()?.(); // Drain the reentrant publish from the successful override.
    stop();
    assert.equal(ctx.layers.size, 0);
  });
});

test('a failed layer removal keeps ownership for a retry', () => {
  withCapturedMicrotasks(pending => {
    const ctx = harness('dark');
    const override = ctx.theme.overrideTokens.bind(ctx.theme);
    let fail = true;
    ctx.theme.overrideTokens = (source, pairs) => {
      const remove = override(source, pairs);
      return () => {
        if (fail) { fail = false; throw new Error('removal rejected'); }
        remove();
      };
    };
    const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
    pending.shift()?.(); // Drain the reentrant publish from the initial override.
    assert.equal(ctx.layers.size, 1);
    ctx.setScheme('light');
    assert.throws(() => pending.shift()(), /removal rejected/);
    assert.equal(ctx.layers.size, 1);
    ctx.setScheme('light');
    pending.shift()();
    assert.equal(ctx.layers.size, 0);
    stop();
  });
});

test('switching back to dark restores a layer removed before a listener throws', () => {
  withCapturedMicrotasks(pending => {
    const ctx = harness('dark'); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
    pending.shift()(); // Drain the initial override publish.
    const unlisten = ctx.on('theme/change', snapshot => {
      if (snapshot.active.colorScheme === 'light' && !ctx.layers.has(PACKAGE_ID)) {
        throw new Error('listener failed after removal');
      }
    });
    ctx.setScheme('light');
    assert.throws(() => pending.shift()(), /listener failed after removal/);
    assert.equal(ctx.layers.size, 0);
    ctx.setScheme('dark');
    pending.shift()();
    assert.equal(ctx.layers.size, 1);
    unlisten();
    stop();
    assert.equal(ctx.layers.size, 0);
  });
});

test('unloading restores underlying layer and preserves later owners', () => {
  const ctx = harness();
  ctx.theme.overrideTokens('before', { '--dsw-alias-bg-base': { light: '#111111', dark: '#111111' } });
  const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  ctx.theme.overrideTokens('after', { '--dsw-alias-link': { light: '#123456', dark: '#123456' } });
  assert.equal(ctx.snapshot().active.tokens['--dsw-alias-bg-base'], '#23272e');
  stop();
  assert.equal(ctx.snapshot().active.tokens['--dsw-alias-bg-base'], '#111111');
  assert.equal(ctx.snapshot().active.tokens['--dsw-alias-link'], '#123456');
});

test('an unrelated theme event never restacks the plugin above a later owner', () => {
  const ctx = harness(); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  ctx.theme.overrideTokens('later', { '--dsw-alias-link': { light:'#123456', dark:'#123456' } });
  assert.equal(ctx.snapshot().active.tokens['--dsw-alias-link'], '#123456');
  assert.deepEqual([...ctx.layers.keys()], [PACKAGE_ID, 'later']); stop();
});

test('stale disposer cannot remove a replacement from the same source', () => {
  const ctx = harness(); const stop = installColorLayer(ctx, PACKAGE_ID, TOKEN_PAIRS);
  ctx.theme.overrideTokens(PACKAGE_ID, { '--test': { light:'x', dark:'y' } });
  stop(); assert.equal(ctx.layers.get(PACKAGE_ID)['--test'], 'y');
});

test('stylesheet ownership touches only its own style resource', () => {
  let appended;
  const node = { setAttribute(k,v) { this[k] = v; }, remove() { this.removed = true; } };
  const document = { createElement(tag) { assert.equal(tag,'style'); return node; }, head: { appendChild(value) { appended = value; } } };
  const stop = installStyles(document, PACKAGE_ID, THEME_CSS);
  assert.equal(appended, node); assert.equal(node['data-dsh-theme'], PACKAGE_ID); assert.equal(node.textContent, THEME_CSS);
  stop(); assert.equal(node.removed,true);
});

test('stylesheet installation rejects a document without a head', () => {
  assert.throws(() => installStyles(undefined, PACKAGE_ID, THEME_CSS), /document\.head is unavailable/);
});

test('sidebar session-state colors follow the interface spec through the owned token layer', () => {
  assert.deepEqual(SESSION_COLORS, {
    hover: '#292e36', hoverText: '#d7dae0',
    selected: '#263b50', selectedText: '#61afef',
    selectedHover: '#2c465f', selectedHoverText: '#80c2fa',
    menuOpen: '#303844', menuOpenText: '#d7dae0', menuBorder: '#587896',
  });
  assert.equal(SESSION_TOKENS['--odpd-session-hover'], '#292e36');
  assert.equal(TOKEN_PAIRS['--odpd-session-selected'].dark, '#263b50');
  for (const name of Object.keys(SESSION_TOKENS)) assert.ok(name in TOKEN_PAIRS, name);
});

test('sidebar stylesheet carries the compact session states and stays dark-scoped', () => {
  assert.ok(SIDEBAR_CSS.includes('[data-row-key^="session:"] { height: 27px; border-radius: var(--dsw-radius-md);'));
  assert.ok(!SIDEBAR_CSS.includes('border-radius: 5px'), 'no ad-hoc radius outside the host scale');
  for (const name of ['hover', 'selected', 'selected-hover', 'selected-hover-text', 'menu-open', 'menu-border']) {
    assert.ok(SIDEBAR_CSS.includes(`--odpd-session-${name}`), name);
  }
  assert.ok(SIDEBAR_CSS.includes('box-shadow: inset 0 0 0 1px var(--odpd-session-menu-border)'));
  assert.ok(SIDEBAR_CSS.includes('data:image/svg+xml'));
  assert.ok(SIDEBAR_CSS.includes('height: 48px'));
  assert.ok(SIDEBAR_CSS.includes('[class*="_newSessionRow"] { margin: 0; }'));
  assert.ok(SIDEBAR_CSS.includes('grid-template-rows: 2px max-content 2px max-content'));
  assert.ok(!SIDEBAR_CSS.includes('::after'), 'no clipped custom tooltip');
  assert.ok(!/#[\da-f]{6}/i.test(SIDEBAR_CSS), 'CSS must consume source tokens');
  for (const line of SIDEBAR_CSS.split('\n').filter(line => line.includes('{'))) assert.ok(line.startsWith('body[data-ds-dark-theme]'), line);
  assert.ok(THEME_CSS.includes(SIDEBAR_CSS), 'sidebar layer is part of the installed stylesheet');
});

test('sidebar registration contributes a localized footer settings entry', () => {
  const registered = []; const locales = [];
  let settings;
  const ctx = {
    effect(fn) { return fn(); },
    locale: { register(ns, dicts) { locales.push([ns, dicts]); return () => {}; } },
    slots: {
      entriesOfSlot(key) { assert.equal(key, 'sidebar.settings'); return settings ? [settings] : []; },
      inject(key, callback) { assert.equal(key, 'sidebar.footer.action'); return callback(); },
      register(options, component) { registered.push([options, component]); return () => {}; },
    },
  };
  const React = { createElement(...args) { return args; } };
  registerSidebar(ctx, React);
  assert.equal(registered.length, 1);
  assert.equal(registered[0][0].name, 'sidebar.footer.action');
  assert.equal(registered[0][0].locale, locales[0][0]);
  assert.equal(locales[0][1].zh.settings, '设置');
  const button = registered[0][1]({ wide: true, t: key => key });
  assert.equal(button[0], 'button');
  assert.equal(button[1].className, 'odpd-sidebar-settings');
  assert.equal(button[1]['data-odpd-wide'], 'true');
  assert.equal(button[1]['aria-label'], 'settings');
  assert.equal(button[1]['aria-haspopup'], 'dialog');
  const opened = [];
  const entry = id => ({ store: { create: () => ({ actions: { open: () => opened.push(id) } }) } });
  button[1].onClick(); // The shell has not mounted yet.
  settings = entry('first');
  button[1].onClick();
  settings = entry('replacement');
  button[1].onClick();
  assert.deepEqual(opened, ['first', 'replacement']);
});

test('generated Client mounts lazily and releases its own dark layer and stylesheet', async () => {
  let loaded;
  const context = vm.createContext({ queueMicrotask, window: { __ModuleLoader__: { load(value) { loaded = value; } } } });
  vm.runInContext(await text('client.js'), context);
  assert.equal(loaded.id, PACKAGE_ID);
  const React = { createElement(...args) { return args; } };
  const plugin = loaded.factory(id => { assert.equal(id, 'react'); return React; }); // No document available before apply.
  assert.deepEqual(Array.from(plugin.inject), ['theme', 'slots', 'locale']);

  const styles = new Set();
  const node = { setAttribute(name, value) { this[name] = value; }, remove() { styles.delete(this); } };
  context.document = { createElement: () => node, head: { appendChild: style => styles.add(style) } };
  const ctx = harness();
  const disposers = [];
  ctx.effect = effect => disposers.push(effect());
  ctx.locale = { register: () => () => {} };
  ctx.slots = {
    inject(key, callback) { assert.equal(key, 'sidebar.footer.action'); return callback(); },
    register(options, component) { assert.equal(options.name, 'sidebar.footer.action'); assert.equal(typeof component, 'function'); return () => {}; },
  };
  plugin.apply(ctx);
  assert.deepEqual([...styles], [node]);
  assert.equal(node.textContent, THEME_CSS);
  assert.equal(ctx.snapshot().active.tokens['--dsw-alias-bg-base'], PALETTE.surface);
  for (const dispose of disposers.reverse()) dispose();
  assert.equal(ctx.layers.size, 0);
  assert.equal(ctx.listeners.size, 0);
  assert.equal(styles.size, 0);
});

test('Host imports with no npm dependencies and does not persist preferences', async () => {
  const host = await import('../index.js');
  assert.equal(host.name, PACKAGE_ID); assert.equal(typeof host.apply, 'function'); host.apply({});
  const sources = await text('src/runtime.mjs') + await text('index.js');
  assert.ok(!/setTheme\(|setFontFamily\(|setFontSize\(|localStorage|fetch\(/.test(sources));
});

test('generated artifacts match their sources', async () => { await build({ check: true }); });

test('README stays within 50 lines and links to packaged documentation', async () => {
  const readme = await text('README.md');
  const lines = readme.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').length;
  assert.ok(lines <= 50, `README has ${lines} lines; move detailed guidance into docs/`);
  const pkg = JSON.parse(await text('package.json'));
  for (const name of ['installation', 'development', 'design-mapping', 'qa']) {
    const path = `docs/${name}.md`;
    assert.ok(readme.includes(`./${path}`), path + ' missing from README navigation');
    assert.ok(pkg.files.includes(path), path + ' missing from package');
    assert.ok((await text(path)).startsWith('# '), path + ' lacks a heading');
  }
});

test('release includes the MIT license, upstream notices, and working document links', async () => {
  const pkg = JSON.parse(await text('package.json'));
  const included = new Set(pkg.files);
  assert.equal(pkg.files.length, included.size, 'no duplicate package paths');
  assert.ok(!pkg.files.some(name => /^(?:src|tools|tests|reference)\//.test(name)), 'development files belong in the source repo');
  for (const name of ['client.js', 'index.js', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'README.md', 'CHANGELOG.md', 'LICENSE', 'THIRD-PARTY-NOTICES.md']) {
    assert.ok(included.has(name), name + ' missing from release');
  }
  assert.ok((await text('CHANGELOG.md')).split('\n').includes(`## ${pkg.version}`), 'release version missing from changelog');
  assert.match(await text('LICENSE'), /^MIT License\n/);
  assert.match(await text('THIRD-PARTY-NOTICES.md'), /Copyright \(c\) 2013-2022 Binaryify/);
  for (const name of pkg.files.filter(path => path.endsWith('.md'))) {
    for (const [, href] of (await text(name)).matchAll(/\]\(([^\s)]+)\)/g)) {
      const [path] = href.split('#');
      if (!path || /^[a-z][\w+.-]*:/i.test(path)) continue;
      const target = posix.normalize(posix.join(posix.dirname(name), path));
      assert.ok(included.has(target), `${name} links to unpackaged file ${target}`);
    }
  }
});

test('manifest and icon exports carry complete localized display resources', async () => {
  const pkg = JSON.parse(await text('package.json'));
  assert.equal(pkg.name, PACKAGE_ID);
  assert.equal(pkg.license, 'MIT');
  assert.notEqual(pkg.private, true);
  assert.equal(pkg.exports['./client'], './client.js'); assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.scripts.postinstall, undefined); assert.equal(pkg.dependencies, undefined);
  for (const locale of ['en','zh']) { const json = JSON.parse(await text('locale/' + locale + '.json')); assert.ok(json.meta.title); assert.ok(json.meta.description); }
  const svg = await text('icon.svg'); assert.ok(svg.startsWith('<svg')); assert.ok(Buffer.byteLength(svg) < 256 * 1024);
});
