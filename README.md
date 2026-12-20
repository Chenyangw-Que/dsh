# DeepSeek Harness Plugins

这个仓库用于开发和维护 DeepSeek Harness（DSH）插件。

## 约定

- 每个插件放在 `plugins/` 下独立目录，并包含 `package.json` 和插件源码。
- 插件功能、版本号和用法变更写入对应插件的 `README.md`。
- 每次由 Codex 完成的源码或配置变更都单独创建 Git 提交，保留完整历史。
- 开发前先查官方文档和社区插件生态；已有可靠插件直接复用或在其基础上修改，不重复造轮子。
- 复用或修改开源插件时，保留原许可证与版权声明，并在 `THIRD_PARTY.md` 记录来源、版本和许可证。
- 社区插件来源参考：
  - [DeepSeek Harness 官方仓库](https://github.com/deepseek-ai/deepseek-harness)
  - [DSH 官方插件开发文档](https://deepseek-harness.github.io/deepseek-harness/)
  - [Awesome DSH Plugin 社区插件索引](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)
- 第三方插件会以用户权限运行代码，可能访问文件、凭据和网络；引入前检查源码，不盲信索引。

## 结构

```text
plugins/
  <plugin-name>/
    package.json
    cordis.patch.yml
    index.js
    README.md
    ...
```

## 插件打包格式

DSH 插件是一个 npm 包，`package.json` 中声明 `dsh.bundle`，指向配置层文件，例如：

```json
{
  "dsh": {
    "bundle": {
      "patch": "./cordis.patch.yml"
    }
  }
}
```

更多细节见 [Package and install a plugin](https://deepseek-harness.github.io/deepseek-harness/en/develop/basic/publish)。

