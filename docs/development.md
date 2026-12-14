# 开发与验证

需要 Node.js 22+，无需安装 npm 依赖。在项目根目录执行：

```powershell
npm run build   # 从 src/ 重新生成 Host 和 Client 入口
npm run check   # 检查生成产物、语法与测试，不改源码或 profile
```

当前源码声明 DSH `>=0.2.3-alpha`。用实际安装执行发布检查，例如 npm 安装目录：

```bash
npm run release:check -- --dsh-dir "$(npm root -g)/@deepseek-ai/dsh"
```

或使用 Desktop 的 ASAR：

```powershell
$asar = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\app.asar"
npm run release:check -- --dsh-asar "$asar"
```

检查通过后会在 `dist/` 生成归档、`package-contents.json`（文件清单、字节数与 SHA-256）和 `verification.json`（本次校验范围）。`npm run pack:local` 只打包，不校验宿主，不应用于发布。

## npm 发布包

[@habaneraa/dsh-my-one-dark](https://www.npmjs.com/package/@habaneraa/dsh-my-one-dark) 是公开的 DSH 组合包。归档 `habaneraa-dsh-my-one-dark-<版本>.tgz` 按 `package.json` 的 `files` 清单生成，包含清单本身、预构建的 Host 和 Client 入口、Cordis patch、中英文资源、图标、README、变更记录、MIT 许可、第三方声明和使用文档。源码、构建工具、测试、配色参考及验证报告留在归档之外。安装时无需构建。

## 版本决策

插件遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)。以包名和导出入口、安装与加载方式、已承诺支持的宿主范围及主题行为为公开兼容约定。按上次发布以来影响最大的一项变更选择级别：

| 级别 | 适用变更 | 递增规则 |
| --- | --- | --- |
| PATCH | 向后兼容的修复，如修正错误配色、恢复被错误排除的宿主版本 | 修订号加一 |
| MINOR | 新增向后兼容的功能或弃用公开接口 | 次版本加一，修订号归零 |
| MAJOR | 破坏兼容性，如移除公开入口或停止支持原先承诺的宿主 | 主版本加一，其余归零 |

日常变更先写入 `CHANGELOG.md` 的未发布区。仅修改文档、测试或 CI 时随下次实际发布交付。准备发布时再确定版本，在变更记录中说明依据；插件版本独立于 DSH 版本。已发布的版本及标签保持不变。

## 发布步骤

1. 复核变更记录与兼容性证据，确定发布级别。将未发布内容归入对应版本标题，同步修改 `package.json` 的 `version`。如改动了源码，先运行 `npm run build` 并检查生成的入口。
2. 运行上面的 `release:check`，核对文件清单和校验值，完成[人工验收](./qa.md)。提交并推送后，在 [Publish to npm](https://github.com/habaneraa/dsh-my-one-dark/actions/workflows/publish.yml) 选择目标分支手动演练。手动运行只做模拟发布。
3. 在已验证的提交上创建 `vX.Y.Z` 标签，发布正式 GitHub Release，说明变更、最低 DSH 版本及必要的迁移步骤。仅推送标签或发布 Pre-release 会跳过 npm 发布。
4. 工作流核对标签和版本。主线发布仅允许从 npm `latest` 递增一次 PATCH、MINOR 或 MAJOR；具体级别由维护者根据变更内容判断。CI 依次验证 DSH `0.2.3-alpha.1` 和 `0.3.0-rc.1`，通过 npm Trusted Publishing（OIDC）发布本次检查生成的归档。npm 信任关系绑定 `habaneraa/dsh-my-one-dark` 的 `publish.yml`，Environment 留空，授权直接发布。
5. 运行 `npm view @habaneraa/dsh-my-one-dark@latest version engines.dsh dist.integrity --registry=https://registry.npmjs.org`，确认版本、宿主范围和归档完整性。失败时先核实 npm 上的实际状态，再修复原因；仅为重试流程时沿用尚未发布的版本号。

## 兼容性与证据边界

以插件实际使用的 API 和界面结构确定最低版本，保留兼容的预发布版和后续版本，避免跟随开发机升级抬高下限。调整范围时同步更新 `engines.dsh`、边界测试、CI 验证版本和安装说明。npm 的 `0.2.3-alpha` 系列从 `0.2.3-alpha.1` 开始，范围下限与可下载的精确版本需分开处理。

宿主检查记录实际版本及结果，不代表未来版本已经验证。`npm run check` 仅说明离线源码检查结果；手动安装/运行、浏览器检查和截图验收是彼此独立的证据，未执行就明确标为未执行。

安装后按[人工验收清单](./qa.md)检查。色值及已知映射限制见[设计映射](./design-mapping.md)，来源和再分发限制见[第三方声明](../THIRD-PARTY-NOTICES.md)。
