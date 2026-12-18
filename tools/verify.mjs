import { readFile, mkdir, writeFile, stat, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { NATIVE_TOKENS, HIGHLIGHTER_EXTENSIONS, PALETTE, SESSION_COLORS } from '../src/palette.mjs';
import { THEME_CSS } from '../src/styles.mjs';
import { readAsarEntry, listAsarEntries } from './asar.mjs';
import { build, root } from './build.mjs';

export function parseArchiveArg(args) {
  if (!args.length) return undefined;
  if (args.length !== 2 || !['--dsh-asar', '--dsh-dir'].includes(args[0]) || !args[1] || args[1].startsWith('--')) {
    throw new Error('Expected --dsh-asar <path> or --dsh-dir <installed CLI directory>');
  }
  return { path: resolve(args[1]), directory: args[0] === '--dsh-dir' };
}

// The manifest uses a single inclusive minimum, including a prerelease.
export function meetsMinimum(version, range) {
  const parse = value => {
    const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value);
    if (!match) throw new Error('Invalid DSH version: ' + value);
    return [match.slice(1, 4).map(Number), match[4]?.split('.')];
  };
  if (!range.startsWith('>=')) throw new Error('Expected a DSH minimum version range');
  const [actual, pre] = parse(version);
  const [minimum, minPre] = parse(range.slice(2));
  // DSH checks ranges with includePrerelease: true, so compare precedence directly.
  for (let i = 0; i < 3; i++) if (actual[i] !== minimum[i]) return actual[i] > minimum[i];
  if (!pre) return true;
  if (!minPre) return false;
  // Same tuple and both prereleases: compare dot-separated identifiers per semver.
  for (let i = 0; i < Math.max(pre.length, minPre.length); i++) {
    if (pre[i] === undefined) return false;
    if (minPre[i] === undefined) return true;
    if (pre[i] === minPre[i]) continue;
    const a = /^\d+$/.test(pre[i]), b = /^\d+$/.test(minPre[i]);
    return a && b ? Number(pre[i]) > Number(minPre[i]) : a !== b ? !a : pre[i] > minPre[i];
  }
  return true;
}

// Older Web builds inline the CSS module with unquoted keys in the minified entry.
const inlineMarkdown = /\{([^{}]*\bfileMention:"[^"]+"[^{}]*\bmarkdown:"[^"]+"[^{}]*)\}/;

// Marker presence alone cannot prove that our attribute selectors match the
// emitted classes: DSH 0.2.3 moved the build hash before the semantic name.
export function verifyMarkdownSelectors(renderer, css = THEME_CSS) {
  const mapping = /\bMarkdownText_module_css_default\s*=\s*\{([^}]+)\}/.exec(renderer)?.[1]
    ?? inlineMarkdown.exec(renderer)?.[1];
  if (!mapping) throw new Error('Missing Markdown CSS-module class mapping');
  const classes = {};
  for (const role of ['markdown', 'fileMention']) {
    const className = new RegExp('(?:^|,)\\s*"?' + role + '"?:\\s*[`"]([^`"]+)[`"]').exec(mapping)?.[1];
    const suffix = '_' + role;
    if (!className?.endsWith(suffix)) throw new Error('Markdown class naming contract changed: ' + role);
    for (const selector of [`[class$="${suffix}"]`, `[class*="${suffix} "]`]) {
      if (!css.includes(selector)) throw new Error('Theme selector does not cover emitted Markdown class: ' + selector);
    }
    classes[role] = className;
  }
  return classes;
}

export async function verify({ archive } = {}) {
  await build({ check: true });
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const report = {
    package: pkg.name, version: pkg.version,
    validation: archive ? 'source and installed DSH contract checks; not a live or visual test' : 'source-only checks; no DSH host inspected',
    targetDshVersion: pkg.engines.dsh,
    sourceColors: Object.keys(PALETTE).length, sidebarStateColors: Object.keys(SESSION_COLORS).length, nativeTokens: Object.keys(NATIVE_TOKENS).length,
    highlighterExtensions: Object.keys(HIGHLIGHTER_EXTENSIONS).length,
    fontAndPreferenceWrites: false,
    nativeTokenCheck: 'not-run', highlighterExtensionCheck: 'not-run', selectorCheck: 'not-run', regionSurfaceCheck: 'not-run', settingsSurfaceCheck: 'not-run', sidebarCheck: 'not-run',
    browserVerification: 'not-performed', profileInstallation: 'not-performed', referenceSha256: {},
  };
  const referenceName = 'one-dark-pro-darker.json';
  const reference = await readFile(join(root, 'reference', referenceName), 'utf8');
  const { source, colors, scopes } = JSON.parse(reference);
  report.paletteSource = source;
  report.referenceSha256[referenceName] = createHash('sha256').update(reference).digest('hex');
  const referenceColors = new Set([...Object.values(colors), ...Object.values(scopes)]);
  for (const [role, value] of Object.entries(PALETTE)) if (!referenceColors.has(value)) throw new Error('Unattributed palette color: ' + role);
  const used = [...THEME_CSS.matchAll(/var\((--odpd-[\w-]+)\)/g)].map(m => m[1]);
  const customNames = new Set([
    ...Object.keys(PALETTE).map(role => '--odpd-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase())),
    ...Object.keys(SESSION_COLORS).map(role => '--odpd-session-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase())),
  ]);
  for (const name of used) if (!customNames.has(name)) throw new Error('Undefined custom variable: ' + name);
  if (archive) {
    if (!await stat(archive.path).then(s => archive.directory ? s.isDirectory() : s.isFile(), () => false)) throw new Error('Expected an existing DSH installation: ' + archive.path);
    const readHost = path => archive.directory ? readFile(join(archive.path, path.replace(/^dsh\//, '')), 'utf8') : readAsarEntry(archive.path, path);
    const host = JSON.parse(await readHost('dsh/package.json'));
    if (host.name !== (archive.directory ? '@deepseek-ai/dsh' : '@deepseek-ai/dsh-desktop-runtime') || !meetsMinimum(host.version, pkg.engines.dsh)) {
      throw new Error(`Expected DSH ${pkg.engines.dsh}; found ${host.name} ${host.version}`);
    }
    const base = 'dsh/node_modules/@deepseek-ai/';
    const client = name => readHost(base + `dsh-client-ui-${name}/lib/client.js`);
    const theme = await client('theme');
    for (const marker of ['data-ds-dark-theme', 'getTheme()', 'overrideTokens(', 'theme/change']) {
      if (!theme.includes(marker)) throw new Error('Missing theme runtime marker: ' + marker);
    }
    const declared = new Set([...theme.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)].map(m => m[1]));
    const missing = Object.keys(NATIVE_TOKENS).filter(name => !declared.has(name));
    if (missing.length) throw new Error('Native token not declared by installed DSH: ' + missing.join(', '));
    const workspace = await client('workspace');
    const skill = await client('skill');
    for (const marker of ['data-row-key', 'aria-selected', 'searchResultRow', 'searchResultTitle']) if (!workspace.includes(marker)) throw new Error('Missing workspace selector marker: ' + marker);
    const sidebar = await client('sidebar');
    for (const marker of ['sidebar.session.action', 'sidebar.footer.action', 'data-slot', 'newSessionRow']) if (!sidebar.includes(marker)) throw new Error('Missing sidebar selector marker: ' + marker);
    for (const marker of ['_menuOpen', '_newSessionContent', '_footArea']) if (!workspace.includes(marker) && !sidebar.includes(marker)) throw new Error('Missing sidebar class fragment: ' + marker);
    report.sidebarCheck = 'sidebar action seats, session-row state and footer hooks passed';
    for (const marker of ['data-tool', 'skill']) if (!skill.includes(marker)) throw new Error('Missing skill marker: ' + marker);
    const layout = await client('layout');
    const conversation = await client('conversation');
    const right = await client('sidebar-right');
    if (!/\[data-windows-titlebar\] \.[\w-]+_frame:before\{[^}]*background:var\(--dsw-specific-sidebar-fill\)/.test(layout)) throw new Error('Windows frame/titlebar no longer consumes sidebar-fill');
    if (!/_card\{[^}]*background:var\(--dsw-specific-input-major\)/.test(conversation) || !/"data-composer-card":\s*true\b/.test(conversation)) throw new Error('Composer input surface could not be verified');
    if (!/`header`,\s*\{className:\s*clsx\(ConversationRoot_module_css_default\.header,[^{}]*children:\s*\[[^{}]*`div`,\s*\{[^{}]*"data-conversation-header-leading":/.test(conversation)) throw new Error('Conversation header direct-child hook could not be verified');
    if (!/"data-sidebar-right-panel":/.test(right) || !/"data-rightbar-col":\s*true\b/.test(layout)) throw new Error('Right sidebar region hook is missing');
    // Closed dock content is hidden/translated, but its absolute wrapper retains width.
    // A wrapper background would therefore remain visible over the conversation.
    if (!/_panel\{[^}]*pointer-events:none[^}]*position:absolute/.test(right) || !/"data-sidebar-right-open":\s*expanded\s*\|\|\s*void 0/.test(right)) throw new Error('Right panel retained-wrapper lifecycle changed; review surface scoping');
    report.regionSurfaceCheck = 'Windows frame, composer card, conversation header and retained right dock passed';
    const settings = await client('settings-general');
    const renderer = await client('renderer');
    if (!renderer.includes('entriesOfSlot(') || !settings.includes('create:()=>shellInstance') || !settings.includes('shellInstance.actions.open()')) {
      throw new Error('Review the shared sidebar.settings store and open action');
    }
    if (!/"data-shortcut-modal":\s*`settings`/.test(settings)) throw new Error('Settings modal hook changed; review the panel surface rule');
    if (!/_navCell\.[\w-]+_active\{[^}]*background:var\(--dsw-specific-sidebar-nav-item-active\)/.test(settings)) throw new Error('Settings selection token could not be verified');
    if (!/_navCell:hover\{[^}]*background-color:var\(--dsw-alias-interactive-bg-hover\)/.test(settings)) throw new Error('Settings hover token could not be verified');
    if (!/_panel\{[^}]*background:var\(--dsw-alias-bg-layer-2\)/.test(settings)) throw new Error('Settings panel no longer consumes the layer-2 surface');
    report.settingsSurfaceCheck = 'settings panel hook, layer-2 fill, selected navigation and host hover passed';
    const assetDir = base + 'dsh-web-frontend/dist/assets/';
    const assets = archive.directory ? (await readdir(join(archive.path, assetDir.replace(/^dsh\//, '')))).map(name => assetDir + name) : (await listAsarEntries(archive.path)).filter(path => path.startsWith(assetDir));
    const stylesheet = assets.find(path => /\/index-[^/]+\.css$/.test(path));
    if (!stylesheet) throw new Error('Missing DSH Web renderer stylesheet');
    const entry = assets.find(path => /\/index-[^/]+\.js$/.test(path));
    if (!entry) throw new Error('Missing DSH Web renderer entry');
    const web = await readHost(entry);
    const primitivesPath = inlineMarkdown.test(web) ? entry : base + 'dsh-client-ui-primitives/lib/client.js';
    const primitives = primitivesPath === entry ? web : await readHost(primitivesPath);
    report.markdownClasses = verifyMarkdownSelectors(primitives);
    const rendererCss = await readHost(stylesheet) + primitives;
    if (!/\.[\w-]+_markdown blockquote\{[^}]*border-left:[^;{}]*var\(--dsw-alias-label-caption\)/.test(rendererCss)) {
      throw new Error('Markdown quote border consumer changed');
    }
    if (!/--dsw-alias-button-primary-fill:\s*var\(--dsw-alias-brand-primary\)/.test(theme) ||
        !/\.[\w-]+_primary:hover:not\(:disabled\)\{[^}]*background:var\(--dsw-alias-button-primary-hover\)/.test(rendererCss)) {
      throw new Error('Native button fill/hover contract changed');
    }
    for (const marker of ['_markdown', '_fileMention', 'md-code-block', 'data-code-block-banner', 'data-code-block-content', 'data-ref-chip']) {
      if (!rendererCss.includes(marker)) throw new Error('Missing DSH renderer marker: ' + marker);
    }
    const provesDiff = source => source.includes('markup.inserted') && source.includes('markup.deleted') &&
      Object.keys(HIGHLIGHTER_EXTENSIONS).every(name => source.includes(name.slice('--shiki-'.length)));
    let generator = provesDiff(rendererCss) ? primitivesPath : undefined;
    for (const path of assets.filter(path => /\/vendor-[^/]+\.js$/.test(path))) {
      const source = await readHost(path);
      if (provesDiff(source)) { generator = path; break; }
    }
    if (!generator) throw new Error('Installed highlighter does not prove support for diff extension variables');
    report.dshVersion = host.version;
    report.nativeTokenCheck = 'passed';
    report.highlighterExtensionCheck = 'passed';
    report.highlighterConsumerEvidence = generator;
    report.selectorCheck = 'workspace, skill, emitted Markdown class suffixes, quotes, code block, reference chips and native primary button consumers passed';
  }
  await mkdir(resolve(root, 'dist'), { recursive: true });
  await writeFile(resolve(root, 'dist/verification.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  return report;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await verify({ archive: parseArchiveArg(process.argv.slice(2)) });
}
