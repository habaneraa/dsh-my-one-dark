# Desktop 人工验收

在实际 DSH Desktop `0.2.2-rc.5` 中执行此清单。

1. 停用其他改色插件并重启；只启用本主题，切换到深色。
2. 检查正文背景 `#23272e`、文字 `#abb2bf`；侧栏/窗口栏/会话栏/菜单 `#1e2227`；composer `#1d1f23`；用户气泡 `#2c313c`；强调蓝 `#61afef`。
3. 选择普通会话和搜索结果，检查选中底色 `#2c313a`、标题 `#d7dae0`。
4. 检查真实设置弹窗：面板 `#1e2227`、选中导航项 `#2c313a`；Tab 焦点清晰，未选中项 hover 可辨。hover 颜色由宿主 `--dsw-alias-interactive-bg-hover` 控制，本主题不全局覆盖。
5. 在真实 Markdown 回复检查标题、引用、粗体、斜体、行内代码、链接、列表、代码 banner/content、语法高亮及 diff。正文选区背景应为 `#67769660`；代码块底色 `#2c313c`、边框 `#3e4452`；diff 背景应为暗色或半透明，不是实心红绿。
6. 检查文件/文件夹提及、技能 chip、plan/deliverables 等卡片、菜单、tooltip、hover/focus 和滚动条。
7. 打开/关闭右侧面板、push/fullscreen 模式、dock 与浮窗，再切换会话。关闭面板时聊天需完整可见，不应有深色矩形遮挡；浮窗外聊天不应被外壳覆盖。
8. 切换浅色，确认主题不覆盖 token；再切回深色，确认没有重复样式或监听。
9. 停用主题，确认其样式与 token 层移除；重启后再次启用确认恢复。字体、字号和深浅色偏好不应被改变。
10. 如做截图对比，固定缩放、DPR、字体和内容；将 Shiki 分类差异及宿主几何差异单独记录，不宣称逐像素一致。

## Markdown 验收样例

````markdown
# 红色标题

> 引用应是 `#5c6370`。

正文是 `#abb2bf`，**粗体为橙色**，*斜体为紫色*，`inline_code` 为绿色。

[普通链接](https://example.com)，应为强调蓝 `#61afef`。

- 列表标记为黄色
- 使用宿主的文件提及验证颜色

```javascript
// comment: #7f848e
const answer = 42;
function greet(name) {
  return "hello " + name;
}
console.log(greet("DSH"));
```

```diff
- removed
+ added
```
````

上游 TextMate 中区分的内建函数、类名、类型和属性，在 DSH 中可能共用同一高亮颜色。