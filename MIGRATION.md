# 项目迁移记录（2026-10-20）

## 固定位置

仓库位于 C:\Users\fanfu\Desktop\repos\dsh-my-one-dark，源码、测试、构建工具、运行入口、图标和本地化、设计文档、人工验收清单、原始设计及必要研究参考资料已集中保留。

## 安装引用

发现 Desktop 已通过本地 link 安装此主题。迁移使用 Desktop 随附 CLI 执行离线 add，将已安装依赖改到新仓库，node_modules 链接也指向新位置。未改变其他插件版本、bundle 选择、主题开关或字体配置。

旧路径 C:\Users\fanfu\Documents\deepseek-harness\default-workspace\tmp\dsh-onedark-pro-darker-20261020 仅保留指向新仓库的 junction，避免尚未重启的进程访问旧绝对路径时失效；真正文件只在新仓库。建议完整退出并重启 Desktop。确认不再有进程使用旧路径后，可仅移除此兼容链接，不要递归跟随链接删除目标仓库。

## 保留与清理

- 保留源码、20 项单元测试、离线构建/校验/打包工具、运行入口、元数据和安装包。
- 保留 README、设计映射、QA、第三方声明及两个原始主题文件。
- [参考资料索引](./reference/README.md)和[版本调研笔记](./reference/dsh-0.2.1-rc.2/rendered-surfaces.md)集中存放选择器证据、DSH 0.2.1-rc.2 源码快照和可读研究视图。
- 删除重复解包验证目录、全量 ASAR 文件索引和一次性提取/格式化/迁移脚本。
- [迁移哈希清单](./reference/migration-manifest.json)记录保留文件的源哈希和目标哈希；README、研究笔记与生成产物因路径更新或重新打包而允许不同。

## 校验结果

复制时 45 个保留文件的 SHA-256 全部匹配。新目录重新通过 20 项单元测试、48 个原生 token 与 2 个高亮器扩展校验，并重新打包。已检查 Markdown 本地引用，未进行页面截图/像素验收。

## pnpm peer 提示

迁移 add 成功且未下载包。只读 peers check 报告缺失 peer 的请求方为原有 @eddyskywalker/dsh-chatgpt-subscription 和 @hmkk/dsh-appearance；本主题没有 peerDependencies。该检查因此返回非零，但不代表本次路径更新失败；本次不修复这些无关依赖，不额外下载或改动其版本。
