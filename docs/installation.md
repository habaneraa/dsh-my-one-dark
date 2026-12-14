# 安装与更新

## 选择安装来源

推荐通过 DSH 安装 [npm 发布包](https://www.npmjs.com/package/@habaneraa/dsh-my-one-dark)。指定版本可在包名后追加 `@版本号`。每个版本的安装要求以该版本的 `engines.dsh` 为准：

```bash
npm view @habaneraa/dsh-my-one-dark@latest version engines.dsh --registry=https://registry.npmjs.org
```

插件 `1.3.1` 将 DSH 安装要求从 `1.3.0` 的 `>=0.3.0-rc.1` 放宽至 `>=0.2.3-alpha`。如需测试本地源码，可在仓库根目录执行以下命令（Web profile）：

```bash
dsh plugin --profile web add "$PWD"
```

也可用 `github:habaneraa/dsh-my-one-dark#<commit>` 安装指定提交，或使用[发布检查](./development.md)生成的离线归档。

## Desktop 界面

1. 停用其他修改颜色的插件，避免主题覆盖冲突；旧插件有残留时完整重启 Desktop。
2. 在 **插件 → 添加插件 / 安装第三方插件** 中，输入 `@habaneraa/dsh-my-one-dark`，或输入项目目录、离线归档的 Windows 绝对路径。
3. 启用主题，并在 **设置 → 通用 → 外观** 中选择深色。
4. 按管理器提示重启，再依照[人工验收清单](./qa.md)检查效果。

目录安装需要保持项目路径稳定。主题不修改字体；字体设置请使用 DSH 自带设置。

## Desktop 内置 CLI

使用 Desktop 随附的 CLI，不要另用 `npx @deepseek-ai/dsh` 管理 Desktop profile。在项目根目录执行：

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh --version
# 以下三种来源任选其一。npm 发布包：
& $dsh plugin --profile desktop add '@habaneraa/dsh-my-one-dark'
# 本地目录：
& $dsh plugin --profile desktop add (Get-Location).Path
# 离线归档：
$archive = (Get-Content -Raw .\dist\package-contents.json | ConvertFrom-Json).filename
& $dsh plugin --profile desktop add (Resolve-Path ".\dist\$archive").Path
```

安装位置不同时调整 CLI 路径。同名包只保留一个来源，不要手改 profile 或创建目录链接；更换来源后按管理器提示重启。

从旧包名 `@local/dsh-onedark-pro-darker` 迁移时，先在插件页卸载旧包，再安装 `@habaneraa/dsh-my-one-dark`，并按管理器提示重启。

## 更新何时生效

- **npm 安装：**在插件管理界面更新到兼容版本，按提示重启。需要回退时，卸载后按指定版本重新安装。
- **目录安装：**修改源码后按开发文档完成构建，再重载插件或重启 Desktop，使其读取新的客户端入口。不保证自动热更新。
- **归档安装：**重新运行发布检查，安装新归档后按提示重启。生成归档不会自动安装或重载。
- **同版本重打包：**归档名和版本号不变，用新 `package-contents.json` 中的 SHA-256 区分新旧归档。若已安装旧归档，先卸载旧包，再添加新归档；仅重启不会替换已安装的包。

## 停用与卸载

在插件页停用会释放主题自己的颜色覆盖和样式，不改变字体、字号或深浅色偏好。卸载也可退出 Desktop 后执行：

```powershell
& $dsh plugin --profile desktop remove @habaneraa/dsh-my-one-dark
```

需要回滚时停用本主题，再启用原外观插件；有残留时完整重启。安装来源变更作用于整个 profile。
