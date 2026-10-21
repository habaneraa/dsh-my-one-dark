# Desktop 人工验收

此清单供安装后在真实 Desktop 使用。交付时未执行，不是截图或视觉成功报告。

1. 关闭旧外观插件并重启；只开启新主题，切到深色。
2. 检查正文底 `#23272e`；左右侧栏、顶部窗口栏、会话标题/标签栏 `#1e2227`；composer `#1d1f23`（原 DSH 默认为 `#2c2c2e`）；用户气泡 `#2c313c`；菜单/tooltip `#1e2227`。正文 `#abb2bf`，主强调 `#61afef`。
3. 选中普通会话和搜索结果：底 `#2c313a`，标题 `#d7dae0`。
4. 在聊天中选取正文：选区背景 `#67769660`，原文字前景不被强制替换。
5. 在一条真实 Markdown 回复中检查下方内容，不以独立 HTML 预览代替。
6. 检查代码 banner/content 都为 `#2c313c`，边框 `#3e4452`，未高亮文字 `#abb2bf`。
7. 查看 plan/deliverables 等卡片、菜单、设置、hover/focus、滚动条；检查本机 DSH 升级后是否出现漏色。右侧面板完全关闭时聊天必须整宽可见、没有深色矩形遮挡；打开/关闭 push 与 fullscreen 模式时背景应随实际面板一起滑动。另测关闭 dock、保留浮窗以及切换会话，浮窗以外的聊天不能被外壳填色遮住。
8. 测试文件提及、文件/文件夹引用、技能 chip、增删差异；diff 底色应是透明填充，不是满屏实心红绿。
9. 切到浅色：新包不再覆盖 token；再回深色：只装一层，无重复样式/监听。
10. 停用新包：它自己的样式和 token 层消失；重新开启后恢复。字体、字号、深浅色偏好不应被改变。
11. 100% 缩放、同一 DPR、同一字体与内容下截图比较。原始 Codex 窗口几何及 Shiki 合并语法类别的差异需按[映射表](./design-mapping.md)单列，不能宣称已逐像素一致。

## 用于真实消息的 Markdown 内容

# 红色标题

> 引用应是 #5c6370。

正文是 #abb2bf，**粗体为橙色**，*斜体为紫色*，`inline_code` 为绿色。

[普通链接](https://example.com)，应为 Codex 强调蓝 #61afef。

- 列表标记为黄色
- 使用宿主的文件提及验证蓝色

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

细分类别提醒：内建函数、类名、类型、属性在 DSH 中可能被合并为同一个 Shiki token；这不是已经实现的 Highlight.js 分类复刻。
