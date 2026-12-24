# FloatNote 浮笺

DeepSeek Harness 的悬浮笔记与图片便签插件。它挂在会话输入区，界面以独立悬浮窗呈现，不占用聊天消息空间。

## 功能

- 悬浮按钮可拖动、松手后自动吸附到屏幕左右边缘；按钮位置和主窗口位置按会话保存。
- 主窗口可拖动、调整大小，点击窗口外部不会收起。
- Markdown 笔记：新建、编辑、实时预览；独立笔记编辑窗口可拖动、调整大小。
- 图片便签：把图片拖进窗口，或选中浮笺后直接粘贴剪贴板图片；支持 PNG、JPEG、GIF、WebP、BMP、AVIF。只有浮笺主页面被选中时才会接管粘贴，否则仍由 DSH 输入框接收。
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
  floatnote-trash/<hash>/       # 本会话的回收站
```

删除卡片是移动到回收站，不会立刻从磁盘删除；清空回收站才会真正删除该会话回收站目录。索引损坏时，宿主会把旧索引重命名为 `.broken-<时间戳>` 并重新开始空索引，原文件不会被覆盖。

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
- 每个会话最多 500 张卡片；单条笔记正文最多 2 MiB；单张图片最多 30 MiB。
- 图片写入和笔记写入走临时文件 + 原子重命名；同一会话的索引变更串行化。
- 需要 `sessions` 与 `workingDirectory` 服务；"用系统应用打开 / 显示在文件管理器 / 打开回收站"在桌面宿主有 `desktopFiles` 时可用，否则返回明确错误。

## 开发结构

- `index.js`：Cordis 宿主插件。`FloatNoteService` 继承 `TypertRemoteService`，通过一个 JSON envelope RPC 方法暴露所有操作；使用 `sessionId` 隔离数据，使用 `ctx.desktopFiles` 可选打开本地路径。
- `client.js`：单文件 React 客户端。通过 `window.__ModuleLoader__.load` 注册，挂载到 `conversation.composer.dock` 会话插槽，再用 `createPortal` 把悬浮层放到 `document.body`。
- `cordis.patch.yml`：插入宿主服务条目。
- `locale/*.json`：插件清单里的中英文文案；界面文案同时内嵌在客户端，按浏览器语言选择。

## 验证记录

- 宿主集成测试覆盖快照、新建、保存、上传/读取图片、重命名路径转义、置顶、手动排序、设置、会话隔离、删除入回收站、清空回收站与打开回收站。
- 客户端在 jsdom + React 18 环境跑通：打开悬浮窗、新建笔记、输入标题与 Markdown 正文、保存、卡片渲染 Markdown、关闭编辑窗口。
- 插件的宿主条目已在运行中的 DSH profile 显示为 `active`。
