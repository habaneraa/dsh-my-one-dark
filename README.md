# One Dark Pro Darker for DSH

[One Dark Pro Darker](https://github.com/Binaryify/OneDark-Pro) 经典主题在 DeepSeek Harness 上的移植。覆盖深色界面、Markdown 和语法高亮，保留原有字体和外观偏好。

1.4.0 将深色侧边栏的会话行高缩至 27px，用蓝色标出当前会话，右键菜单单独描边。底部可直接打开设置，更多菜单保留原有功能。

## Markdown 配色预览（1.3.1）

![One Dark Pro Darker 主题效果](./docs/theme-preview.png)

## 安装

在插件管理界面选择添加插件，输入 `@habaneraa/dsh-my-one-dark` 并安装，启用后切换到深色外观

**npm 发布包：** [@habaneraa/dsh-my-one-dark](https://www.npmjs.com/package/@habaneraa/dsh-my-one-dark)。内含预构建的主题入口、图标和中英文资源，安装时无需编译。

**兼容性：** 插件 `1.5.0` 支持 DSH `>=0.2.3-alpha`。同一份主题适配 DSH 0.3 和 0.4 的文件预览。CodeMirror 语法颜色由宿主提供，详见[验证范围](./docs/qa.md#文件预览)。

**Web 命令行：**

```bash
dsh plugin --profile web add @habaneraa/dsh-my-one-dark
```

更多信息：[安装与更新](./docs/installation.md) · [开发、版本与发布](./docs/development.md) · [变更记录](./CHANGELOG.md) · [设计映射](./docs/design-mapping.md) · [人工验收](./docs/qa.md)。
