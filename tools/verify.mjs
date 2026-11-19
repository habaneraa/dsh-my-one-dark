import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { NATIVE_TOKENS, HIGHLIGHTER_EXTENSIONS, PALETTE } from '../src/palette.mjs';
import { THEME_CSS } from '../src/styles.mjs';
import { readAsarEntry, listAsarEntries } from './asar.mjs';
import { build, root } from './build.mjs';

export async function verify() {
  await build({ check: true });
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const report = {
    package: pkg.name, version: pkg.version,
    validation: 'offline source/manifest/token validation; not a live or pixel-level test',
    sourceColors: Object.keys(PALETTE).length, nativeTokens: Object.keys(NATIVE_TOKENS).length,
    highlighterExtensions: Object.keys(HIGHLIGHTER_EXTENSIONS).length,
    fontAndPreferenceWrites: false,
    nativeTokenCheck: 'not-run', highlighterExtensionCheck: 'not-run', selectorCheck: 'not-run', regionSurfaceCheck: 'not-run', settingsSurfaceCheck: 'not-run',
    browserVerification: 'not-performed', profileInstallation: 'not-performed', referenceSha256: {},
  };
  for (const name of ['OneDark-Pro-Darker.codex-theme-v1', 'theme.js', 'one-dark-pro-darker-surfaces.json']) {
    report.referenceSha256[name] = createHash('sha256').update(await readFile(join(root, 'reference', name))).digest('hex');
  }
  const refs = (await readFile(join(root, 'reference/OneDark-Pro-Darker.codex-theme-v1'), 'utf8')) + await readFile(join(root, 'reference/theme.js'), 'utf8') + await readFile(join(root, 'reference/one-dark-pro-darker-surfaces.json'), 'utf8');
  const referenceColors = new Set((refs.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) ?? []).map(c => c.toLowerCase()));
  for (const [role, value] of Object.entries(PALETTE)) if (!referenceColors.has(value)) throw new Error('Unattributed palette color: ' + role);
  const used = [...THEME_CSS.matchAll(/var\((--odpd-[\w-]+)\)/g)].map(m => m[1]);
  for (const name of used) if (!Object.keys(PALETTE).some(role => '--odpd-' + role.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) === name)) throw new Error('Undefined custom variable: ' + name);
  const flag = process.argv.indexOf('--dsh-asar');
  const archive = flag >= 0 ? process.argv[flag + 1] : process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Programs', 'DeepSeek Harness', 'resources', 'app.asar') : undefined;
  if (archive && await stat(archive).then(s => s.isFile()).catch(() => false)) {
    const base = 'dsh/node_modules/@deepseek-ai/';
    const theme = await readAsarEntry(archive, base + 'dsh-client-ui-theme/lib/client.js');
    const declared = new Set([...theme.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)].map(m => m[1]));
    const missing = Object.keys(NATIVE_TOKENS).filter(name => !declared.has(name));
    if (missing.length) throw new Error('Native token not declared by installed DSH: ' + missing.join(', '));
    const version = JSON.parse(await readAsarEntry(archive, base + 'dsh-client-ui-theme/package.json')).version;
    const workspace = await readAsarEntry(archive, base + 'dsh-client-ui-workspace/lib/client.js');
    const skill = await readAsarEntry(archive, base + 'dsh-client-ui-skill/lib/client.js');
    for (const marker of ['data-row-key', 'aria-selected', 'searchResultRow', 'searchResultTitle']) if (!workspace.includes(marker)) throw new Error('Missing workspace selector marker: ' + marker);
    for (const marker of ['data-tool', 'skill']) if (!skill.includes(marker)) throw new Error('Missing skill marker: ' + marker);
    const layout = await readAsarEntry(archive, base + 'dsh-client-ui-layout/lib/client.js');
    const conversation = await readAsarEntry(archive, base + 'dsh-client-ui-conversation/lib/client.js');
    const right = await readAsarEntry(archive, base + 'dsh-client-ui-sidebar-right/lib/client.js');
    if (!/\[data-windows-titlebar\] \.\w+_frame:before\{[^}]*background:var\(--dsw-specific-sidebar-fill\)/.test(layout)) throw new Error('Windows frame/titlebar no longer consumes sidebar-fill');
    if (!/_card\{[^}]*background:var\(--dsw-specific-input-major\)/.test(conversation) || !conversation.includes('"data-composer-card": true')) throw new Error('Composer input surface could not be verified');
    if (!/"header", \{\s*className: clsx\(ConversationRoot_module_css_default.header,[\s\S]*?"data-conversation-header-leading": ""/.test(conversation)) throw new Error('Conversation header hook could not be verified');
    if (!right.includes('"data-sidebar-right-panel"') || !layout.includes('"data-rightbar-col"')) throw new Error('Right sidebar region hook is missing');
    // Closed dock content is hidden/translated, but its absolute wrapper retains width.
    // A wrapper background would therefore remain visible over the conversation.
    if (!/_panel\{[^}]*pointer-events:none[^}]*position:absolute/.test(right) || !right.includes('"data-sidebar-right-open": expanded || void 0')) throw new Error('Right panel retained-wrapper lifecycle changed; review surface scoping');
    report.regionSurfaceCheck = 'Windows titlebar/sidebar-fill, composer/input-major, conversation header, right-panel hook and retained-wrapper lifecycle passed';
    const settings = await readAsarEntry(archive, base + 'dsh-client-ui-settings-general/lib/client.js');
    if (!settings.includes('"data-shortcut-modal": "settings"')) throw new Error('Settings modal hook changed; review the panel surface rule');
    if (!settings.includes('background:var(--dsw-specific-sidebar-nav-item-active)')) throw new Error('Settings nav selection no longer consumes the sidebar nav token');
    if (!settings.includes('background:var(--dsw-alias-bg-layer-2)')) throw new Error('Settings panel no longer consumes the layer-2 surface');
    report.settingsSurfaceCheck = 'settings panel/layer-2 and nav selection token remain distinct; data-shortcut-modal hook present';
    const assets = (await listAsarEntries(archive)).filter(path => path.startsWith(base + 'dsh-web-frontend/dist/assets/vendor-') && path.endsWith('.js'));
    let generator;
    for (const path of assets) {
      const source = await readAsarEntry(archive, path);
      if (source.includes('markup.inserted') && source.includes('markup.deleted') && Object.keys(HIGHLIGHTER_EXTENSIONS).every(name => source.includes(name.slice('--shiki-'.length)))) {
        generator = path; break;
      }
    }
    if (!generator) throw new Error('Installed highlighter does not prove support for diff extension variables');
    report.dshVersion = version;
    report.nativeTokenCheck = 'passed';
    report.highlighterExtensionCheck = 'passed';
    report.highlighterConsumerEvidence = generator;
    report.selectorCheck = 'workspace and skill markers passed; Markdown manually traced in installed renderer';
  } else {
    if (flag >= 0) throw new Error('Supplied --dsh-asar does not exist');
    report.hostCheckNote = 'No installed Windows ASAR found; use --dsh-asar <path> for host token validation.';
  }
  await mkdir(resolve(root, 'dist'), { recursive: true });
  await writeFile(resolve(root, 'dist/verification.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  return report;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await verify();
