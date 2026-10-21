# DSH 0.2.1-rc.2 rendered-surface theme research

Read-only application research. Only workspace-local metadata, source copies, and research notes were written. No plugin implementation, installs, profile changes, browser/server launches, or mock renderers. The source theme was read first.

## Source palette and installed build

Source: [theme.js](<../theme.js#L24-L84>).

| Source surface | Exact source value | Source lines |
| --- | --- | --- |
| Text selection background | `#67769660` | 25–27 |
| Selected sidebar thread / title | `#2c313a` / `#d7dae0` | 28–33 |
| Markdown h1–h6 | `#e06c75` | 34–41 |
| Blockquote text | `#5c6370` | 42–44 |
| Strong / bold | `#d19a66` | 45–48 |
| Emphasis / italic | `#c678dd` | 49–52 |
| Inline code | `#98c379` | 53–55 |
| Code-block background / border color | `#2c313c` / `#3e4452` | 56–59 |
| Code base | `#abb2bf` | 60–62 |
| Comment / keyword / string | `#7f848e` / `#c678dd` / `#98c379` | 63–65 |
| Number, literal / function / built-in | `#d19a66` / `#61afef` / `#56b6c2` | 66–69 |
| Class, type / property / attr | `#e5c07b` / `#e06c75` / `#d19a66` | 70–73 |
| Language variable / other variable | `#e5c07b` / `#e06c75` | 74–75 |
| Inline mention / ordinary link / list marker | `#61afef` / `#c678dd` / `#e5c07b` | 76–84 |

The JavaScript source itself does **not** specify a global app base, diff colors, or skill colors. These are defined by the separate [Codex theme snapshot](../OneDark-Pro-Darker.codex-theme-v1), and are not exact mappings of theme.js alone.

Installed version is 0.2.1-rc.2: [theme package metadata](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/package.json#L1-L4>), and sidebar build string `0.2.1-rc.2-332895e`: [sidebar renderer](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar/lib/client.js#L169-L170>).

## Actual selectors

Use `body[data-ds-dark-theme]` as the dark scope, not Codex `:root[data-theme="dark"]`. DSH's palette selectors are verified in [theme-readable.txt:2337–2406](<theme-readable.txt#L2337-L2406>) (original theme bundle line 1413).

Define the explanatory shorthand **M** as `div:is([class^="_markdown_"],[class*=" _markdown_"])`. Do not literally emit `M` as a selector. The root is a `div` with the semantic `_markdown_` CSS-module prefix. Include `div` because the Markdown **file icon** also has an `_markdown_` class. Neither selector contains a generated hash. Root creation: [frontend-readable.txt:24302–24307](<frontend-readable.txt#L24302-L24307>), original frontend JS line 176. File-icon collision: [frontend-css-readable.txt:1164–1165](<frontend-css-readable.txt#L1164-L1165>).

| Surface | DSH selector / structure | Evidence |
| --- | --- | --- |
| Regular selected sidebar session | `[data-row-key^="session:"][role="treeitem"][aria-selected="true"]` | [workspace renderer:2273–2278](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-workspace/lib/client.js#L2273-L2278>) |
| Selected session title | Above row `> span[class$="_title"]`; robust class-list alternative `[class*="_title"]` inside that row | [workspace renderer:2308–2315](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-workspace/lib/client.js#L2308-L2315>) |
| Selected search result | `[role="treeitem"][aria-selected="true"][class*="_searchResultRow"]` | [workspace renderer:2178–2185](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-workspace/lib/client.js#L2178-L2185>) |
| Search result title | Above row `[class*="_searchResultTitle"]` | [workspace renderer:2197–2199](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-workspace/lib/client.js#L2197-L2199>) |
| Markdown headings | `M :is(h1,h2,h3,h4,h5,h6)` | [frontend-readable.txt:23929–23944](<frontend-readable.txt#L23929-L23944>) |
| Strong / emphasis | `M strong`, `M em` | [frontend-readable.txt:23950–23964](<frontend-readable.txt#L23950-L23964>) (original JS 168) |
| Blockquote | `M blockquote` | [frontend-readable.txt:23940–23943](<frontend-readable.txt#L23940-L23943>) |
| Inline code | `M :not(pre)>code` | [frontend-css-readable.txt:1284–1294](<frontend-css-readable.txt#L1284-L1294>) |
| Markdown code-block wrapper | `M .md-code-block` | [frontend-readable.txt:23720–23740](<frontend-readable.txt#L23720-L23740>) |
| Code header / content | `[data-code-block-banner]`, `[data-code-block-content]` | [frontend-readable.txt:23725–23740](<frontend-readable.txt#L23725-L23740>) |
| Highlighted code | `.md-code-block pre.shiki`; inner `code` / `.line` / style-bearing `span` | [frontend-readable.txt:23647–23658](<frontend-readable.txt#L23647-L23658>), [23692–23695](<frontend-readable.txt#L23692-L23695>) |
| External Markdown links | `M a[href]` | [frontend-readable.txt:24083–24105](<frontend-readable.txt#L24083-L24105>) |
| Assistant file mentions / file links | `M button:is([class^="_fileMention_"],[class*=" _fileMention_"])`; authored file links also `_fileLink_` | [frontend-readable.txt:23964–23974](<frontend-readable.txt#L23964-L23974>), [24112–24128](<frontend-readable.txt#L24112-L24128>) |
| User file / folder / skill references | `[data-ref-chip="file"]`, `[data-ref-chip="folder"]`, `[data-ref-chip="skill"]` | [ReferenceChip DOM:21644–21657](<frontend-readable.txt#L21644-L21657>), [reference renderer:32–36](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-reference/lib/client.js#L32-L36>), [60–64](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-reference/lib/client.js#L60-L64>), [skill renderer:275–278](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L275-L278>) |
| List markers | `M li::marker` | [frontend-css-readable.txt:1256–1258](<frontend-css-readable.txt#L1256-L1258>) |
| Compact / reasoning Markdown | `M[data-markdown-variant="compact"]` | [frontend-readable.txt:24302–24307](<frontend-readable.txt#L24302-L24307>) |
| Tool diff root | `[data-diff]` | [frontend-readable.txt:23172](<frontend-readable.txt#L23172>) (original JS 145) |
| Tool diff added / deleted | `[data-diff] [class^="_add_"]`, `[data-diff] [class^="_del_"]`; classes may follow `_line_`, so use `[class*=" _add_"]` / `[class*=" _del_"]` too | [frontend-css-readable.txt:2180–2191](<frontend-css-readable.txt#L2180-L2191>), [kind map:23092–23093](<frontend-readable.txt#L23092-L23093>) |
| Skill tool root | `[data-tool="skill"][data-state]`; states are preparing, running, ok, error, stopped | [skill renderer:125–134](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L125-L134>), [160–166](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L160-L166>), [211–216](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L211-L216>) |
| Expandable skill row | `[data-tool="skill"] [data-expandable][aria-expanded]` | [skill renderer:202–216](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L202-L216>) |
| Skill instructions | `[data-tool="skill"] section pre`; `pre[data-error]` signals failure | [skill renderer:248–257](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-skill/lib/client.js#L248-L257>) |

No Codex `data-markdown-text-style`, `data-markdown-copy`, `data-app-action-sidebar-thread-selected`, `data-thread-title-trigger`, `CodeContent`, `hljs-*`, `data-appearance="inline-mention"`, or `data-testid="chatgpt-citation"` should be used.

The root prefix is a version-scoped fallback, **not a public compatibility contract**. Prefer actual attributes and CSS variables where present.

## Citations and links

There is no inline ChatGPT citation component in the inspected Markdown renderer. Markdown footnote references are plain `sup` text, not links, and definitions render under `section[data-footnotes].footnotes`: [frontend-readable.txt:24214–24218](<frontend-readable.txt#L24214-L24218>), [24239–24248](<frontend-readable.txt#L24239-L24248>). A broad `a[href]` rule therefore does not need the Codex citation exclusion.

Web tool results use `[data-web="search"]` and `[data-web="fetch"]`, with source links outside the nested Markdown answer: [frontend-readable.txt:24352–24375](<frontend-readable.txt#L24352-L24375>). Do not indiscriminately treat every tool-result link as an inline citation.

The theme declares `--dsw-alias-markdown-citation`, but no consumer appeared in the inspected current Markdown/frontend renderer: [theme-readable.txt:2398–2406](<theme-readable.txt#L2398-L2406>). A declaration alone is not proof of a rendered citation surface.

## CSS variables and scope

Relevant real palette variables, declared in original theme bundle line 1413:

- Application and surfaces: `--dsw-alias-bg-base`, `--dsw-alias-bg-layer-1/2/3`, `--dsw-alias-bg-overlay`, `--dsw-specific-sidebar-fill`, `--dsw-specific-bubble`, `--dsw-specific-input-major`.
- Text: `--dsw-alias-label-primary/secondary/tertiary/caption`, `--dsw-alias-link`.
- Borders: `--dsw-alias-border-l1/l2/l3/l4`.
- Markdown: `--dsw-alias-markdown-inline-code`, `--dsw-alias-markdown-code-block`, `--dsw-alias-markdown-code-block-banner`, `--dsw-alias-markdown-citation`, `--dsw-alias-markdown-tag`.
- Semantic diff: `--dsw-alias-code-diff-added/deleted`, `--dsw-alias-state-success-primary`, `--dsw-alias-state-error-primary`.

Exact dark declarations: [theme-readable.txt:2337–2450](<theme-readable.txt#L2337-L2450>).

No dedicated heading, strong, emphasis, blockquote-text, or marker-color variables were found. These need narrow Markdown selectors rather than changing broad label tokens and accidentally recoloring the whole UI.

Code-block local variables: `--dsl-code-block-background`, `--dsl-code-block-banner-background-color`, `--dsl-code-block-border-radius`; [frontend-css-readable.txt:2288–2298](<frontend-css-readable.txt#L2288-L2298>). These can localize Markdown-only changes without repainting every tool output using the global code-block token.

Selection: the Codex variable does not exist in DSH. The inspected general base/theme/frontend styles contain no general `::selection` consumer. Use a scoped actual `body[data-ds-dark-theme] ::selection { background-color:#67769660; }` rule for ordinary text. `--dsw-alias-bg-document-selection` is declared but must not be assumed to govern normal chat selection: [theme-readable.txt:2340](<theme-readable.txt#L2340>).

Border limit: DSH's Markdown code-block wrapper has **no default border**, only background and radius: [frontend-css-readable.txt:2288–2298](<frontend-css-readable.txt#L2288-L2298>). Merely setting `border-color:#3e4452` is source-property faithful but may be invisible. Adding border width/style would be an explicit extension.

## Highlighting / Shiki mapping

DSH uses `createCssVariablesTheme` named `css-variables`, prefix `--shiki-`, not highlight.js. The caller is [frontend-readable.txt:22092–22115](<frontend-readable.txt#L22092-L22115>) and the nonstreaming HTML path is [22136–22139](<frontend-readable.txt#L22136-L22139>). Streaming spans carry inline variable-based style objects, not semantic scope classes: [23647–23658](<frontend-readable.txt#L23647-L23658>).

Default DSH Shiki variable sheet: [theme bundle:1427–1428](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/lib/client.js#L1427-L1428>), readable [theme-readable.txt:2722–2743](<theme-readable.txt#L2722-L2743>).

| Real variable | Suggested source-palette mapping | Exact/approximate |
| --- | --- | --- |
| `--shiki-foreground` | `#abb2bf` | Exact code base |
| `--shiki-background` | `#2c313c` | Exact source code-block background |
| `--shiki-token-comment` | `#7f848e` | Exact source comments; Shiki also docstrings |
| `--shiki-token-keyword` | `#c678dd` | Nearest source keyword; wider Shiki group |
| `--shiki-token-string` | `#98c379` | Source string palette |
| `--shiki-token-string-expression` | `#98c379` | Source string palette; Shiki also tags |
| `--shiki-token-constant` | `#d19a66` | Approximate: numbers/literals AND several variable/property/support scopes |
| `--shiki-token-function` | `#61afef` | Approximate: functions AND built-ins, types, inherited classes, attribute names |
| `--shiki-token-parameter` | `#e06c75` | Palette extension using source variable red |
| `--shiki-token-punctuation` | `#abb2bf` | Palette extension using code base |
| `--shiki-token-link` | `#c678dd` | Source link palette |
| `--shiki-token-inserted` | `#98c379` | Diff extension; supported generator but absent default DSH sheet |
| `--shiki-token-deleted` | `#e06c75` | Diff extension |
| `--shiki-token-changed` | Not implemented | Source provides no diffChanged semantic; do not invent one |

The exact bundled scope groups are in [vendor-readable.txt:3123–3176](<vendor-readable.txt#L3123-L3176>) (original vendor JS line 12):

- Constant: `constant.numeric`, `constant.language`, placeholders, `variable.language.this`, `variable.other.object/class/constant`, `meta.property-name/value`, generic `support`.
- Keyword: `keyword`, `storage.*`, some Clojure/YAML/node/JSON support scopes and key-value/template punctuation.
- Function: `support.function`, `entity.name.type`, `entity.other.inherited-class`, `meta.function-call`, constructors, `entity.other.attribute-name`, `entity.name.function`.
- String-expression: `entity.name.tag`, quoted/regexp/interpolated/template strings, YAML plain values, `keyword.other.template`.

**Exact source highlight.js parity is impossible with these variables alone.** Source function blue / built-in cyan / type yellow / attr orange collapse into one emitted Shiki function variable. Number orange / language-variable yellow / property red also collapse into the constant group. The resulting DOM does not expose the original TextMate scope per span, so CSS cannot safely split these. Do not target unstable hashes or fake `.hljs-*` classes. A custom highlighter/theme change would be a separate implementation task.

Avoid blanket code-span foreground rules: they destroy token colors. Set the code base on the wrapper/pre/code and override the variables consumed by spans.

Compact Markdown deliberately forces `pre`, `pre code`, and `pre span` to `color:inherit!important`: [frontend-css-readable.txt:1380–1424](<frontend-css-readable.txt#L1380-L1424>). Preserve that hierarchy by default, or explicitly document overriding compact reasoning colors as a behavior extension.

## Diff and skill appearance

Chat write/edit tool cards actually mount shared `DiffBlock`: [tool renderer:1704–1708](<research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-tool/lib/client.js#L1704-L1708>).

For `[data-diff]`:

- Added line foreground / inset marker: `--dsw-alias-state-success-primary`.
- Deleted line foreground / inset marker: `--dsw-alias-state-error-primary`.
- Added/deleted line **backgrounds**: `--dsw-alias-code-diff-added/deleted`.
- Context / path text: secondary label; gap text: tertiary label.

Verified consumer rules: [frontend-css-readable.txt:2175–2195](<frontend-css-readable.txt#L2175-L2195>). These diff background tokens should use translucent or dark fills, **not opaque foreground green/red**.

Separate file-diff tokens are declared: `--dsw-alias-file-diff-added-bg/gutter/marker`, `--dsw-alias-file-diff-deleted-bg/gutter/marker`; dark defaults `#1f3124/#132016/#41c977` and `#3c1f1b/#28130e/#fa423e`: [theme-readable.txt:2413–2420](<theme-readable.txt#L2413-L2420>). No consumer was found in the inspected frontend, chat/tool, sidebar files/right/document-preview bundles. Do not claim a verified separate file-diff DOM surface based only on declarations.

Skill tool cards default to tertiary header text, secondary on hover, global code-block background/borders in instructions; semantic error/warning colors are retained. The instructions are plain `pre` **not Markdown**, so Markdown heading/token selectors do not style them. State and DOM citations are above. Skill references are slash chips using `[data-ref-chip="skill"]`; the built-in chip appearance uses business-primary and a code-font alias, which should not be overridden if fonts must remain untouched: [frontend-css-readable.txt:1179–1189](<frontend-css-readable.txt#L1179-L1189>).

## Research limits

- Static packaged-source verification only; no browser/DOM/screenshot inspection was authorized or performed.
- Semantic class-prefix/suffix fallbacks are correct for this installed build but not a guaranteed future public API.
- CSS variables are preferable where they genuinely reach a current consumer; mere variable declarations are insufficient.
- Shared Markdown selectors affect assistant responses, compact reasoning, context/system Markdown, and Markdown previews unless scoped further by stable container attributes such as `[data-chat-flow-kind]` / `[data-chat-group-part]`.
- No audit of `ctx.theme` registration/override lifecycle was duplicated; that is another agent's scope.

The one-off archive index and extraction scripts were discarded during repository migration. The maintained [ASAR reader](../../tools/asar.mjs) supports current validation. Research source snapshots preserve original line numbers; readable views insert line breaks and label fragments with their original source line. These snapshots are maintenance references, not runtime dependencies.
