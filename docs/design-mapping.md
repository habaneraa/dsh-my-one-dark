# 设计映射与兼容性

## 目标与证据

唯一兼容目标为 **DSH Desktop `0.2.2-rc.5`**。发布前用真实 `app.asar` 运行[发布检查](./development.md)；视觉行为按[人工验收清单](./qa.md)核对。

配色直接移植自 Binaryify 的 [One Dark Pro Darker](https://github.com/Binaryify/OneDark-Pro/blob/6f711d1c8d0b57e08beacf1ed6ed22a63e574dcd/themes/OneDark-Pro-darker.json)。源码仓库的 `reference/one-dark-pro-darker.json` 固定记录所用的工作台颜色和 TextMate scope；上游版权及许可见[第三方声明](../THIRD-PARTY-NOTICES.md)。

## 色彩映射摘要

| 表面/角色 | 颜色 | 映射说明 |
| --- | --- | --- |
| 正文背景 / 正文文字 | `#23272e` / `#abb2bf` | 保留来源色 |
| 导航、窗口栏、菜单、tooltip | `#1e2227` | DSH chrome 统一采用导航/标签语义；不宣称与上游 titleBar 一致 |
| composer / 用户消息气泡 | `#1d1f23` / `#2c313c` | 分别取输入区与请求背景色 |
| 选中会话、搜索结果 | `#2c313a`；标题 `#d7dae0` | 保持选中层次 |
| 设置面板 / 选中导航项 | `#1e2227` / `#2c313a` | 面板与所选项有意区分；规则限定于 `[data-shortcut-modal="settings"]` |
| 正文选区 | `#67769660` | 保留 alpha；不强制替换选区文字色 |
| 界面强调与链接 / 列表标记 | `#61afef` / `#e5c07b` | 使用上游 `textLink.foreground` 和 `punctuation.definition.list.begin.markdown` |
| 代码块底色 / 边框 | `#2c313c` / `#3e4452` | 边框为 1px 适配；宿主原本无可见边框 |
| 新增 / 删除语法和 diff | `#98c379` / `#e06c75` | diff 背景应为半透明或暗色，不用实心前景色 |

设置面板由 `ui-settings-general` 绘制，使用 layer-2；主题只为面板设置更深的背景，不改全局 layer-2 或悬停 token。右侧停靠面板关闭时，宿主仍保留其绝对定位外壳；主题只在外壳重绑定背景 token，不直接绘制它，避免遮挡聊天。

## Markdown 与高亮限制

- 保留来源主题中的标题、引用、粗体、斜体、行内代码、代码块、注释等配色；文件/文件夹提及、技能 chip 和普通链接使用 DSH 对应语义。
- DSH 将 Shiki 高亮映射到较少的 CSS token；上游 TextMate scope 中不同的函数、内建、类型等类别在 DSH 中可能共用颜色。渲染后的 Markdown 链接采用 `textLink.foreground`，不是编辑器中链接 URL 的语法色。
- diff 新增/删除背景用暗色或透明填充；共享宿主差异视图的布局与标记保持宿主行为。
- 保留宿主的字体、字号、圆角、布局、模糊和动效，不追求与 VS Code 像素级一致。

本表是设计映射和预期行为，不是测试报告。未通过指定版本的发布门禁或未完成人工验收时，应明确报告为未验证。