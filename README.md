# DeepSeek Harness Plugins

这个仓库用于开发和维护 DeepSeek Harness（DSH）插件。

## 约定

- 每个插件放在 `plugins/` 下独立目录，并包含 `package.json` 和插件源码。
- 插件功能、版本号和用法变更写入对应插件的 `README.md`。
- 每次由 Codex 完成的源码或配置变更都单独创建 Git 提交，保留完整历史。

## 结构

```text
plugins/
  <plugin-name>/
    package.json
    README.md
    ...
```

