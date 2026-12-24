# FloatNote 浮笺

DeepSeek Harness 的悬浮笔记与图片便签插件。它挂在会话输入区，界面以独立悬浮窗呈现，不占用聊天消息空间。

## 功能

- 悬浮按钮可拖动、松手后自动吸附到屏幕左右边缘；按钮位置和主窗口位置按会话保存。
- 主窗口可拖动、调整大小，点击窗口外部不会收起。
- Markdown 笔记：新建、编辑、实时预览；独立笔记编辑窗口可拖动、调整大小。
- 图片便签：把图片拖进窗口，或选中浮笺后直接粘贴剪贴板图片；支持 PNG、JPEG、GIF、WebP、BMP、AVIF。只有浮笺主页面被选中时才会接管粘贴，否则仍由 DSH 输入框接收。
- 预览窗口按需加载：笔记正文在打开编辑器时读取，图片卡片按可见区域懒加载并自动生成缩略图；大列表首次打开不读取全部正文和原图。
- 编辑过程中会保存本地草稿；关闭窗口、切换会话或刷新后可恢复未保存的标题和正文。
- 卡片排序：最新在前、最早在前、手动拖动排序；手动排序会在下次打开时保留。
- 图片卡片支持放大预览、重命名、复制图片、复制路径、用系统应用打开、在文件管理器中显示。
- 删除进入本会话回收站，可在设置里打开回收站目录或清空回收站。
- 每个 DSH 会话独立保存；切换会话不会看到另一个会话的卡片。

## 数据位置

内容写在当前会话工作目录下的 `floatnote/`：

```text
floatnote/
  floatnote-index.json          # 每个会话的卡片索引和窗口设置
  floatnote-notes/*.md          # 笔记正文，带简单元信息头
  floatnote-images/img-*.png    # 原始图片文件
  floatnote-images/img-*.thumb.webp # 图片卡片缩略图（可选缓存）
  floatnote-trash/<hash>/       # 本会话的回收站
  floatnote-journal/*.json      # 写入事务日志，启动时自动恢复或回滚
```

删除卡片是移动到回收站，不会立刻从磁盘删除；清空回收站才会真正删除该会话回收站目录。索引损坏时，宿主会把旧索引重命名为 `.broken-<时间戳>` 并重新开始空索引，原文件不会被覆盖。写入使用临时文件 + 原子重命名和事务日志；崩溃后下次访问会自动回滚未完成的修改，截断的索引会被隔离并保留诊断副本。

## 安装

在 DSH 的插件管理页选择添加插件，输入仓库地址即可安装：

```text
https://github.com/vnpng/dsh-floatnote
```

也可以使用 `git+https://github.com/vnpng/dsh-floatnote.git`。安装器会直接拉取仓库内容，不需要额外构建或打包。安装完成后启用浮笺，并在浏览器界面刷新一次即可加载。

本地开发时，也可以在插件管理里安装绝对路径：

```text
/path/to/floatnote
```

插件的 `cordis.patch.yml` 会插入 `floatnote` 服务条目；宿主服务名是 `floatnote`，客户端通过 `remote.floatnote.rpc` 调用。

## 运行限制

- 只接受图片魔数识别出的 PNG/JPEG/GIF/WebP/BMP/AVIF，拒绝 SVG 与任意其他文件。
- 每个会话最多 500 张卡片；单条笔记正文最多 2 MiB；单张图片最多 30 MiB；缩略图最长边 1200px。
- 图片、笔记和缩略图写入都走临时文件 + 原子重命名；同一存储目录的索引变更串行化，避免并发请求覆盖彼此。
- 图片上传会校验文件魔数；SVG 和非图片文件会被拒绝。缩略图生成失败时回退到原图，不影响卡片显示。
- 需要 `sessions` 与 `workingDirectory` 服务；"用系统应用打开 / 显示在文件管理器 / 打开回收站"在桌面宿主有 `desktopFiles` 时可用，否则返回明确错误。

## 开发结构

- `index.js`：Cordis 宿主插件。`FloatNoteService` 继承 `TypertRemoteService`，通过一个 JSON envelope RPC 方法暴露所有操作；使用 `sessionId` 隔离数据，使用 `ctx.desktopFiles` 可选打开本地路径。
- `client.js`：单文件 React 客户端。通过 `window.__ModuleLoader__.load` 注册，挂载到 `conversation.composer.dock` 会话插槽，再用 `createPortal` 把悬浮层放到 `document.body`。
- `cordis.patch.yml`：插入宿主服务条目。
- `locale/*.json`：插件清单里的中英文文案；界面文案同时内嵌在客户端，按浏览器语言选择。

## 验证记录

- `npm test`：宿主测试覆盖懒加载快照、笔记生命周期、图片/缩略图生命周期、删除入回收站、事务日志回滚、损坏索引隔离、并发写入串行化。
- `node --check index.js client.js`：通过语法检查。
- 本轮新增的懒加载、草稿恢复、ESC 关闭等浏览器交互需在 DSH 刷新加载插件后进行手工验证。
