# 设计映射与可验证范围

来源：[Codex 主题](../reference/OneDark-Pro-Darker.codex-theme-v1)、[theme.js VERSION 12](../reference/theme.js)与 [One Dark Pro Darker 原版](https://github.com/Binaryify/OneDark-Pro/blob/master/themes/OneDark-Pro-darker.json)的[背景色摘录](../reference/one-dark-pro-darker-surfaces.json)。色值由[palette](../src/palette.mjs)集中保存，适配规则由[styles](../src/styles.mjs)生成。

## 基础主题

| 原字段 | 原始值 | DSH 实现 | 状态 |
| --- | --- | --- | --- |
| variant | dark | 按 `active.colorScheme` 安装/移除覆盖层；CSS 限于 `body[data-ds-dark-theme]` | 已实现；不写偏好 |
| surface / editor.background | #23272e | base、正文、专用 document-preview 背景 | 原值；右侧辅助面板局部 base 例外 |
| chrome / sideBar.background、tabsBackground | #1e2227 | 左右侧栏、窗口栏、会话标题/标签栏、layer-1、菜单与 tooltip | 上游原值；窗口栏采用 tabs/panel 语义，而非上游 titleBar 的 #23272e |
| input / input.background、agentsChatInput.background | #1d1f23 | specific-input-major，包含 composer | 上游输入区原值；替代 DSH 默认 #2c2c2e |
| bubble / chat.requestBackground | #2c313c | specific-bubble，用户消息气泡 | 上游请求背景原值 |
| ink | #abb2bf | primary / secondary、Shiki foreground | 原值 |
| accent | #61afef | business-primary、brand-primary、普通链接、文件提及 | 原值 |
| diffAdded | #98c379 | success、差异 marker、Shiki inserted；差异背景按 DSH 20% 填充派生 | 语义映射 |
| diffRemoved | #e06c75 | error、差异 marker、Shiki deleted；差异背景按 DSH 20% 填充派生 | 语义映射 |
| skill | #c678dd | `[data-ref-chip="skill"]` | 原值 |
| fonts.ui / code | null / null | 不更改 DSH 自身字体、字号 | 已遵守 |
| contrast | 60 | 保留来源元数据；未找到等价公共 API | 不假定移植成功 |
| opaqueWindows | false | 保留来源元数据；不更改 Electron 原生窗口 | 无等价验证 |
| codeThemeId | one | 映射到 DSH Shiki 变量，不伪造 Codex theme id | 分类存在差异 |

## theme.js 的每一类外观规则

| 原设计对象 | 精确色值 | DSH 实现 | 限制 |
| --- | --- | --- | --- |
| 文本选区背景 | #67769660 | `::selection` + document-selection token | 保留 8 位 alpha，不转成 RGB |
| 选中会话背景 | #2c313a | `data-row-key` session + `aria-selected`；同时覆盖搜索结果 | 不依赖哈希 |
| 选中标题 | #d7dae0 | 被选会话标题、搜索结果标题 | 原值 |
| h1…h6 | #e06c75 | DSH Markdown div 下原生 heading | 不修改字号 |
| blockquote | #5c6370 | Markdown blockquote | 故意保留原本偏低对比度，不自动提亮 |
| strong / b | #d19a66 | 对应原生元素 | 原值 |
| em / i | #c678dd | 对应原生元素 | 原值 |
| inline-code | #98c379 | Markdown 非 pre 下 code | DSH 容器适配 |
| code-block 背景 | #2c313c | 原生 token、`.md-code-block`、banner/content、Shiki background | 原值 |
| code-block 边框 | #3e4452 | `.md-code-block` 1px solid | DSH 原无边框，1px 为适配几何 |
| code foreground | #abb2bf | pre/code base、Shiki foreground | 不粗暴覆盖 span 颜色 |
| hljs-comment | #7f848e | Shiki comment | 原值 |
| hljs-keyword | #c678dd | Shiki keyword | 原值 |
| hljs-string | #98c379 | Shiki string / string-expression | 原值 |
| hljs-number / literal | #d19a66 | Shiki constant | 类别合并 |
| hljs-title.function_ | #61afef | Shiki function | 原值；下列类别被宿主合并 |
| hljs-built_in | #56b6c2 | 原值保留在 palette；宿主与 function 等共享输出类别 | 无法仅靠 token 单独着色 |
| hljs-title.class_ / type | #e5c07b | 原值保留；宿主不同语法可能并入 function / constant | 无法保证细分一致 |
| hljs-property | #e06c75 | 原值保留；宿主部分属性落入 constant | 无法保证细分一致 |
| hljs-attr | #d19a66 | 原值保留；部分属性名落入 function | 无法保证细分一致 |
| hljs-variable.language_ | #e5c07b | 原值保留；宿主与 constant 共享输出类别 | 无法仅靠 token 区分 |
| hljs-variable 非 language | #e06c75 | Shiki parameter 为最接近映射 | 语法分类不同 |
| 文件 inline-mention | #61afef | Markdown fileMention 语义前缀；file/folder reference chip | 不使用不存在的 Codex 属性 |
| 普通链接 | #61afef | link token 与 Markdown a[href] | 采用 Codex accent。theme.js 的 `a[href]` 紫色 #c678dd 只作用于 ChatGPT 网页端的 `[data-markdown-text-style]`，Codex 主题快照并未定义链接色，故不作为 Codex 依据 |
| li::marker | #e5c07b | Markdown 列表标记 | 原值 |

## 未定义表面的适配政策

2026-10-21 按用户要求补充原版 One Dark Pro Darker 的表面语义：正文保持 #23272e，导航/窗口 chrome/菜单使用 #1e2227，composer 使用 #1d1f23，消息气泡使用 #2c313c。原版 titleBar 本身仍是 #23272e；这里有意将 DSH 窗口栏与 tabsBackground/侧栏统一，形成比正文稍深的框架，不宣称是 VS Code 的逐区域原样复制。菜单用实色替代宿主半透明中性灰，避免透底产生偏色。layer-2/3 仍取 #2c313a，保留浮起卡片、对话框和选中态与内凹框架的区别；边框、弱文字以及 Markdown/语法高亮保持原设计。布局、模糊、终端 ANSI、圆角、动效保留宿主逻辑。

设置弹窗单独修正：宿主面板以 `--dsw-alias-bg-layer-2` 自绘，而导航选中项使用 `--dsw-specific-sidebar-nav-item-active`；本项目原先把两者都映射为 `#2c313a`，导致选中/聚焦框背景与整块面板重复，只剩描边可见。按上游 `editorWidget.background` / `sideBar.background`，面板取 `#1e2227`；导航选中项保留 `list.activeSelectionBackground` `#2c313a`。规则限定在稳定属性 `[data-shortcut-modal="settings"]`，不改全局 layer-2，也不依赖哈希类名；宿主依据为 `dsh-client-ui-settings-general` 中的面板 `background:var(--dsw-alias-bg-layer-2)` 与 `.active{background:var(--dsw-specific-sidebar-nav-item-active)}`。

## 区域背景的结构证据

- Windows 窗口框架与顶部伪元素直接使用 `--dsw-specific-sidebar-fill`，见[布局实现:73](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-layout/lib/client.js#L73)。无须覆盖窗口几何或生成类名。
- 会话标题/标签栏用 `header:has(> [data-conversation-header-leading])`，直接子元素结构见[会话实现:17901–17908](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-conversation/lib/client.js#L17901-L17908)。
- composer 卡片直接消费 `--dsw-specific-input-major`，见[卡片样式:18703](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-conversation/lib/client.js#L18703)与[稳定标记:18987–18990](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-conversation/lib/client.js#L18987-L18990)。不额外修改卡片描边、内边距或焦点行为。
- 右侧 `[data-sidebar-right-panel]` **仅**局部重绑定 `--dsw-alias-bg-base`，让 dock pane 与浏览器内部根节点一起采用 chrome 色；该绝对定位外壳在关闭时仍保留宽度，内部 dock 才负责移出和隐藏，因此无论开关态都不能给外壳直接填背景，否则会遮住聊天或破坏滑动动画。来源见[右栏实现:1143](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar-right/lib/client.js#L1143)与[常驻宽度/开关标记:1407–1417](../reference/dsh-0.2.1-rc.2/research-sources/dsh/node_modules/@deepseek-ai/dsh-client-ui-sidebar-right/lib/client.js#L1407-L1417)。布局轨道 `[data-rightbar-col]` 只设置背景、不扩大变量覆盖范围。`--dsw-alias-bg-document-preview` 独立保留正文色（用于 PDF 等专用背景），这不等于所有文档元素都保留正文底：透明的文本预览和 iframe 外壳仍会采用面板背景，变量不会跨 iframe 改写嵌入页面。浮窗仍保留 layer-2 背景。菜单实际消费 `--dsw-menu-surface-fill` / `--dsw-specific-menu`，不是遮罩或 overlay。
- 上述布局和会话参考副本于本次只读检查安装包后补充；仅作维护资料，不包含在离线安装归档中。安装包中的验证器直接检查本机 ASAR 对应结构。

## 生命周期

- 独立 source：`@local/dsh-onedark-pro-darker`，不占用旧插件 source。
- 监听 `theme/change`，以微任务合并更新并重新读取最新快照，避免同步嵌套发布让 ui-layout 最终收到旧快照；另在变更守卫中先更新模式再增删层，防止 API 自发事件重入。
- 显式保存并释放 API disposer；清理时先取消监听，再移除自己的层。
- 不保存/恢复整个 body.style 快照，不覆盖后注册者的层。
- 样式表是插件 effect 独占资源；停用/HMR 自动删除，不插入或替换业务 UI 节点。
- 不读取会话数据、不访问网络、不修改 profile、不写字体偏好、不依赖 WSL 运行时。

## 兼容性检查证据

研究以当前安装包 DSH 0.2.1-rc.2 为准：theme runtime 的 token API 与样式表、workspace 的 session/search result 行、Markdown 原生渲染器、skill/reference chip。静态 token 校验结果见[报告](../dist/verification.json)。**这些是源码和静态结构证据，不是运行中 DOM 或截图像素验收。**
