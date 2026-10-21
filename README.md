# One Dark Pro Darker — DSH Desktop 本地主题插件

这是基于你提供的 **Codex 主题 + theme.js VERSION 12** 制作的独立 DSH 插件，并按 [One Dark Pro Darker 原版](https://github.com/Binaryify/OneDark-Pro/blob/master/themes/OneDark-Pro-darker.json)补充区域背景层次。Markdown/语法原始颜色逐项保留；不插值灰阶、不自动调整对比度、不修改字体或字号。

> **验证边界：**本包做的是原设计色值与样式语义的移植，不能声称已达到跨应用的“100% 像素级复刻”。DSH 的 Shiki 语法分类、原生窗口材质及布局与 Codex 不同；具体限制见下文和[设计映射表](./DESIGN-MAPPING.md)。最初开发仅做离线验证；迁移时已将现有 Desktop 安装引用改为本仓库，仍未进行运行中页面的截图/视觉验证。

## 你得到什么

- 包名：`@local/dsh-onedark-pro-darker`，版本 `1.0.0`。
- 目标：Windows DSH Desktop；依据本机 **0.2.1-rc.2** 的实际 API/渲染器校验。
- 正文基底 `#23272e`；侧栏/顶部栏 `#1e2227`；composer `#1d1f23`；用户气泡 `#2c313c`；菜单 `#1e2227`。
- 文字 `#abb2bf`、强调色 `#61afef`；窗口栏有意沿用原版 tabs/panel 深底，而非原版 titleBar 的正文同色。
- 选中会话 `#2c313a` / `#d7dae0`，代码块 `#2c313c` / `#3e4452`。
- 标题红、引用灰、粗体橙、斜体紫、行内代码绿、链接紫、文件提及蓝、列表标记黄。
- 差异增删、技能标签和 Shiki 高亮使用原始语义色。
- **只在深色模式生效**。浅色模式不安装颜色覆盖层，不强制或持久化切换偏好。
- 零运行时依赖、零安装/构建生命周期脚本；已附带预构建入口和离线安装包。

来源快照：[Codex 主题](./reference/OneDark-Pro-Darker.codex-theme-v1)、[原始 theme.js](./reference/theme.js)。参考社区插件：[LX-HMKK/DSH-appearance](https://github.com/LX-HMKK/DSH-appearance)；只参考接入规范，不使用其改编色板或字体设置实现。

## 一、给 DSH Desktop 实装（界面方式）

### 1. 先停用旧外观插件

在 Desktop 左侧 **插件 → 已安装插件** 中关闭 `Appearance+ / 外观增强`（`@hmkk/dsh-appearance`）以及其他同时改颜色的插件。**不必卸载**，原配置保留，方便回滚。

关闭后完整退出并重启 DSH Desktop。被参考的旧版本代码未显式释放 token disposer，单纯关闭可能留下本次进程中的覆盖层；重启能清掉它。不要让两个外观插件同时覆盖同一组 token。

原始主题的 `fonts.ui` 和 `fonts.code` 都是 `null`，因此新包不写字体。需要保留自己喜欢的字体时，请在 DSH **设置 → 通用 → 更多字体设置** 中单独配置；不要仅为字体重新开启旧外观插件。

### 2. 项目固定目录

项目已整理并迁移到：

```text
C:\Users\fanfu\Desktop\repos\dsh-my-one-dark
```

可以直接用此目录安装开发版。目录安装会链接本地文件，**安装后不要删除或随意移动该目录**；也可以使用下一节的 `.tgz` 安装方式。维护用的 DSH 渲染器调研、源码版本快照和原始设计资料见[参考资料索引](./reference/README.md)。

### 3. 安装并启用

在 **插件 → 添加插件 / 安装第三方插件** 中输入上述稳定目录的 **Windows 绝对路径**（该目录内应直接有[包清单](./package.json)），安装完成后选择 **立即启用**。

不要输入 WSL 的 `/home/ff/...` 路径，也不要手工修改 profile 清单或创建 junction。设计文件已包含在包内，运行时不访问 WSL。

### 4. 切换深色并确认结果

在 **设置 → 通用 → 外观** 中选择 **深色**。如果安装结果显示 `restart-required`，重启 Desktop；代码包替换或来源路径变化后也应重启，不能仅因文件已保存就假定新代码已生效。

确认插件详情里新包已启用，且旧外观包已关闭。可参考[人工验收清单](./QA.md)逐项检查。

## 二、用 Desktop 内置 CLI 安装离线包

**应使用当前 Desktop 随附的命令，不要用 `npx @deepseek-ai/dsh` 另启一个 npm CLI 来管理 Desktop profile。**随附命令才带有此安装的 Desktop 管理运行时。

项目中已保留[离线包](./dist/local-dsh-onedark-pro-darker-1.0.0.tgz)，可以直接从固定仓库目录安装。在 PowerShell 中执行：

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh --version
& $dsh plugin --profile desktop add "C:\Users\fanfu\Desktop\repos\dsh-my-one-dark\dist\local-dsh-onedark-pro-darker-1.0.0.tgz"
```

若你的 DSH 安装位置不同，调整 `$dsh` 为实际随附命令路径。使用 `add` 安装组合包时会把依赖和组合包选择写入 `desktop` profile。随后回到 Desktop 插件页刷新，按实际激活提示操作，必要时完整重启。

本机 profile 是 `C:\Users\fanfu\.dsh\profiles\desktop`。当前已安装目录版；本次迁移使用内置 CLI 的离线 `add` 更新了本地引用。上述归档命令用于手动更换来源，不要再重复安装两个来源。

从本地目录进行开发安装也可以：

```powershell
& $dsh plugin --profile desktop add "C:\Users\fanfu\Desktop\repos\dsh-my-one-dark"
```

同名包只保留一个安装来源。可用内置 CLI 的 `add` 指向新来源，再重启 Desktop；如果插件管理器要求先移除或拒绝删除运行中的包，按提示退出 Desktop 后再操作。

## 三、停用、卸载与回滚

- 在插件页关闭新主题：本插件释放自己的 token 层和样式表，恢复仍在生效的其他主题/内置颜色，不改写你的深浅色、字体或字号偏好。
- 卸载可在插件页执行，或退出 Desktop 后运行：

```powershell
& $dsh plugin --profile desktop remove @local/dsh-onedark-pro-darker
```

- 回滚到旧外观：关闭/移除新包，再重新启用旧外观包；有残留或提示需要重启时，重启 Desktop。
- 不建议手改 profile 的依赖、bundle 列表或覆盖层。安装是跨该 profile 所有会话的持久变更。

## 四、开发与验证

已生成可安装文件，不需要先执行 `npm install`。开发需要 Node.js（建议 22+）：

```powershell
node tools/build.mjs       # 从 src 生成零依赖 Host/Client 入口
node tools/check.mjs       # 构建、语法检查、单元测试、本机 DSH token 校验
node tools/pack.mjs        # 生成可复现 npm 兼容 .tgz 与内容/哈希清单
```

也提供 `npm run build`、`npm run check`、`npm run pack:local`。检测其他安装目录时：

```powershell
node tools/verify.mjs --dsh-asar "D:\Apps\DeepSeek Harness\resources\app.asar"
```

[校验报告](./dist/verification.json)明确区分静态验证、真实安装和浏览器验证；[打包清单](./dist/package-contents.json)记录归档文件及 SHA-256。报告中的参考 SHA-256 是包内文本快照的哈希，不是对 WSL 原始字节做出的未验证断言。

开发入口：[颜色与 token 映射](./src/palette.mjs)、[DSH 样式适配](./src/styles.mjs)、[可释放的运行时](./src/runtime.mjs)、[构建器](./tools/build.mjs)、[测试](./tests/theme.test.mjs)。修改源文件后重新构建，并重新安装/按管理器提示重启；本包不承诺源码修改会自动热更新当前 Desktop。

## 五、严格复刻的范围与差异

1. **文字和 Markdown 色值不改，背景按上游语义分层。**色值来自两个原参考文件与新增的[上游背景摘录](./reference/one-dark-pro-darker-surfaces.json)；派生的 diff 背景仅保留 DSH 的透明填充机制。没有使用社区插件的 `#1b1d23` 底色。
2. **窗口材质：**保留 `contrast: 60` 与 `opaqueWindows: false` 的来源数据，但本机 DSH 无已核实的等价接口；不谎称设置几个 CSS 变量就实现了 Codex 的原生窗口透明和对比度算法。
3. **Shiki 与 Highlight.js：**DSH 把函数、内建函数、类型、类名和部分属性等合并成较粗的变量类别。原脚本为它们指定不同颜色，但单靠官方主题 API 无法在相同的 Shiki 输出变量中再区分。原始细分类色值完整保留，原生高亮按最接近的类别映射，不复制无效 `.hljs-*` 规则冒充生效。
4. **组件结构：**DSH 代码块没有默认边框；为了显示原文件规定的边框色，适配层加了 1px 边框。代码 banner 使用同一背景。圆角、间距、字体、布局保留 DSH，不凭空设计未在两文件定义的几何。
5. **引用和紧凑内容：**没有伪造 Codex 专有 citation 属性。DSH 原生脚注与 compact reasoning 的结构/语义保持；不能保证与 Codex 引用组件像素一致。
6. **兼容性：**主题优先使用官方 API/token；Markdown 容器只在没有稳定 data hook 的地方使用已核实的 CSS-module 语义前缀，不依赖哈希。DSH 升级后需要重新执行校验和人工验收。
7. **视觉验证：**最初开发未修改 profile；本次迁移只更新了现有本地依赖路径，未改变主题开关或字体设置，也没有启动替代服务器或伪造截图。尚未在运行页面检查 hover/focus、菜单、卡片、差异视图与截图像素，不能把单元测试通过说成视觉完全一致。

许可与来源说明：[第三方声明](./THIRD-PARTY-NOTICES.md)。本包为私人本地用途，未核实原参考资源的再分发授权前请勿发布到 npm 或公开插件市场。

## 迁移状态

项目已迁移到固定仓库，现有 Desktop 本地依赖也已更新。为保护未重启进程，旧临时路径只保留指向本仓库的兼容目录链接，不再存放重复代码。建议完整重启 Desktop 一次；迁移清单、保留资料和 peer 检查结果见[迁移记录](./MIGRATION.md)。
