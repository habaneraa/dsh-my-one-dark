# 设计映射与兼容性

## 目标与证据

要求 **DSH `>=0.2.3-alpha`**。发布前用实际安装运行[发布检查](./development.md)；视觉行为按[人工验收清单](./qa.md)核对。

配色直接移植自 Binaryify 的 [One Dark Pro Darker](https://github.com/Binaryify/OneDark-Pro/blob/6f711d1c8d0b57e08beacf1ed6ed22a63e574dcd/themes/OneDark-Pro-darker.json)。源码仓库的 `reference/one-dark-pro-darker.json` 固定记录所用的工作台颜色和 TextMate scope；上游版权及许可见[第三方声明](../THIRD-PARTY-NOTICES.md)。

## 色彩映射摘要

| 表面/角色 | 颜色 | 映射说明 |
| --- | --- | --- |
| 正文背景 / 正文文字 | `#23272e` / `#abb2bf` | 保留来源色 |
| 次要文字 / 说明文字 | `#a4acba`（近似）/ `#9da5b4` | 次要文字从正文色向上游 `statusBar.foreground` 插值；说明文字不再借用语法注释色 |
| 抬升表面 | `#323842` | 取上游 `list.focusBackground`，在 DSH 中用作 layer-3，不与 layer-2 的 `#2c313a` 同色 |
| 导航、窗口栏、菜单、tooltip | `#1e2227` | DSH chrome 统一采用导航/标签语义；不宣称与上游 titleBar 一致 |
| composer / 用户消息气泡 | `#1d1f23` / `#2c313c` | 分别取输入区与请求背景色 |
| 当前会话 | `#263b50`；标题 `#61afef` | 悬浮及菜单状态见下表 |
| 选中的搜索结果 | `#2c313a`；标题 `#d7dae0` | 沿用原有灰色选中样式 |
| 设置面板 / 选中导航项 | `#1e2227` / `#2c313a` | 面板与所选项有意区分；规则限定于 `[data-shortcut-modal="settings"]` |
| 正文选区 | `#67769660` | 保留 alpha；不强制替换选区文字色 |
| 界面强调与链接 / 列表标记 | `#61afef` / `#e5c07b` | 使用上游 `textLink.foreground` 和 `punctuation.definition.list.begin.markdown` |
| 通用主按钮 / 悬停 | `#61afef` / `#589bd2`（近似） | 主按钮默认填色沿用 DSH `brand-primary`；悬停向正文背景插值，发送/停止按钮仍用宿主独立的 `button-info` 配色 |
| Markdown 引用文字 / 底色 / 左线 | `#9da5b4` / `#2e3440` / `#4b5362` | 用上游 `textBlockQuote` 底色与边线表现语义，避免编辑器引用语法色 `#5c6370` 在聊天中难读 |
| 代码块底色 / 边框 | `#2c313c` / `#3e4452` | 边框为 1px 适配；不复用到全局 `border-l1` 至 `border-l4`，由 DSH 保留各级边线强度 |
| CodeMirror 文件预览 / 行号栏 | `#23272e` | 在 `[data-code-viewer]` 内将 `bg-base` 绑定到 `bg-document-preview`，避免行号栏继承停靠面板底色。语法高亮沿用宿主，选区、搜索和 Diff 使用宿主主题变量 |
| 新增 / 删除语法和 diff | `#98c379` / `#e06c75` | diff 背景应为半透明或暗色，不用实心前景色 |

设置面板由 `ui-settings-general` 绘制，使用 layer-2；主题只为面板本身设置更深的背景，不改通用悬停 token。键盘焦点继续由 DSH 绘制，使用主题的 `state-business-primary` 强调色。右侧停靠面板关闭时，宿主仍保留其绝对定位外壳；主题只在外壳重绑定背景 token，不直接绘制它，避免遮挡聊天。

## 侧边栏布局与状态

侧边栏样式在 `src/sidebar-styles.mjs`，与主题配色层分开维护。展开态会话行高 27px，行圆角沿用宿主的 `--dsw-radius-md`（12px）；DSH 的圆角层级为 xs 4px、sm 8px、md 12px、lg 16px、xl 20px、panel 28px，侧边栏不再引入体系外的自定义半径。会话状态色来自界面规范，不属于上游工作台颜色表：

| 状态 | 背景 | 标题 | 附加 |
| --- | --- | --- | --- |
| 默认 | 透明 | `#abb2bf` | 无 |
| 悬浮 | `#292e36` | `#d7dae0` | 显示操作按钮 |
| 当前会话 | `#263b50` | `#61afef` | 无 |
| 当前会话悬浮 | `#2c465f` | `#80c2fa` | 无 |
| 右键菜单打开 | `#303844` | `#d7dae0` | 1px 内描边 `#587896` |
| 当前会话打开菜单 | `#2c465f` | `#80c2fa` | 1px 内描边 `#587896` |

新会话按钮与面板行统一行高、内边距、图标尺寸、间距和字体，使用 SquarePen 图标；底部 48px 操作栏左侧为设置按钮，右侧更多入口为 32px 纯图标。点击设置时，插件通过 `entriesOfSlot` 读取当前生效的 `sidebar.settings` 注册项。宿主的 `store.create()` 返回设置面板与快捷键共用的实例，直接调用 `actions.open()` 即可打开面板。原菜单中的设置项保留。

## Markdown 与高亮限制

- 标题、粗体、斜体及行内代码取上游语法色；文件/文件夹提及、技能 chip 和普通链接使用 DSH 对应语义。代码注释由上游注释色 `#7f848e` 向 `#9da5b4` 插值，在代码块底色上的对比度约为 `4.7:1`。
- DSH 将 Shiki 高亮映射到较少的 CSS token；上游 TextMate scope 中不同的函数、内建、类型等类别在 DSH 中可能共用颜色。渲染后的 Markdown 链接采用 `textLink.foreground`，不是编辑器中链接 URL 的语法色。
- diff 新增/删除背景用暗色或透明填充；共享宿主差异视图的布局与标记保持宿主行为。
- 侧边栏以外保留宿主的字体、字号、圆角、布局、模糊和动效。

本表是设计映射和预期行为，不是测试报告。未通过指定版本的发布门禁或未完成人工验收时，应明确报告为未验证。
