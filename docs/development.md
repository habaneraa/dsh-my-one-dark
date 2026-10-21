# 开发与验证

需要 Node.js，建议 22+；无运行时依赖，不需要先执行 `npm install`。以下命令在项目根目录运行：

```powershell
node tools/build.mjs       # 从 src 生成 Host/Client 入口
node tools/check.mjs       # 构建、语法、单元测试和本机 DSH 兼容性检查
node tools/pack.mjs        # 生成可复现离线包及文件/哈希清单
```

也可使用 `npm run build`、`npm run check`、`npm run pack:local`。

## 代码入口

| 入口 | 职责 |
| --- | --- |
| [palette](../src/palette.mjs) | 原始色值、语义角色和主题 token |
| [styles](../src/styles.mjs) | DSH 区域与 Markdown 的 CSS 适配 |
| [runtime](../src/runtime.mjs) | 深浅色切换、覆盖层与资源释放 |
| [build](../tools/build.mjs) | 生成零依赖入口；不要手改生成文件 |
| [tests](../tests/theme.test.mjs) | 色值、选择器、生命周期与回归检查 |

修改源码后先运行检查，再按[安装来源](./installation.md#更新何时生效)重载或重新安装。打包不等于安装，也不代表运行中的插件已经加载新代码。

## 兼容性与验证边界

参考 DSH `0.2.1-rc.2`；升级宿主后需要重新校验。检查其他安装位置：

```powershell
node tools/verify.mjs --dsh-asar "D:\Apps\DeepSeek Harness\resources\app.asar"
```

- [校验报告](../dist/verification.json)区分静态检查、安装与浏览器验证；静态通过不等于视觉正确。
- [打包清单](../dist/package-contents.json)记录归档内容和 SHA-256；参考哈希针对仓库内快照。
- 安装后使用[人工验收清单](./qa.md)，尤其检查右侧面板开关、浮窗、浅色模式和停用恢复。
- Shiki 分类与原始 Highlight.js 规则不完全对应，窗口材质也无已核实的等价 API；不承诺跨应用像素级复刻。
- 代码块额外添加 1px 边框以呈现来源边框色；其余几何、字体和布局保留宿主。

完整色值、选择器证据和适配限制见[设计映射](./design-mapping.md)；原始设计和宿主研究见[参考资料](../reference/README.md)。来源许可见[第三方声明](../THIRD-PARTY-NOTICES.md)，未核实再分发许可前不要发布到 npm 或公开插件市场。
