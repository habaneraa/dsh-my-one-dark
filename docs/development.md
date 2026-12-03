# 开发与验证

需要 Node.js 22+，无需安装 npm 依赖。在项目根目录执行：

```powershell
npm run build   # 从 src/ 重新生成 Host 和 Client 入口
npm run check   # 检查生成产物、语法与测试，不改源码或 profile
```

本地发布要求 DSH `>=0.2.3-alpha.3`。用实际安装执行发布检查，例如 npm 安装目录：

```bash
npm run release:check -- --dsh-dir "$(npm root -g)/@deepseek-ai/dsh"
```

或使用 Desktop 的 ASAR：

```powershell
$asar = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\app.asar"
npm run release:check -- --dsh-asar "$asar"
```

检查通过后会在 `dist/` 生成归档、`package-contents.json`（文件清单、字节数与 SHA-256）和 `verification.json`（本次校验范围）。`npm run pack:local` 只打包，不校验宿主，不应用于发布。

## 代码与发布内容

源码、构建工具、测试和配色参考在开源仓库维护。安装归档仅包含运行入口、manifest/patch、locale、图标，以及 README、变更记录、MIT 许可、第三方声明和使用文档。

## 兼容性与证据边界

宿主检查记录实际版本及结果，不代表未来版本已经验证。`npm run check` 仅说明离线源码检查结果；手动安装/运行、浏览器检查和截图验收是彼此独立的证据，未执行就明确标为未执行。

安装后按[人工验收清单](./qa.md)检查。色值及已知映射限制见[设计映射](./design-mapping.md)，来源和再分发限制见[第三方声明](../THIRD-PARTY-NOTICES.md)。
