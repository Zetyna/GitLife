# GitLife 未然

用 Git 分支记录生活、模拟不同选择，再把合适的建议合并进计划。

[在线试用](https://zetyna.github.io/gitlife/)　·　[个人主页](https://zetyna.github.io/)

试用版直接打开 Zetyna / GitLife。进入 [diary](life/diary) 阅读更新，打开 Issues 查看示例问题，编辑 [TODO.md](life/TODO.md) 或从一篇日记 Fork。改动只保存在当前标签页的临时副本中，模拟和 PR 建议使用预设内容。完整 AI 和本机持久化请运行本地版。

## 本地运行 0.2.0

Windows + Node.js 24。双击 Start.cmd，或在项目文件夹运行 node server.mjs。地址为 http://127.0.0.1:4179/ 。只在可信的单用户电脑使用。服务仅监听回环地址，不提供账户认证。旧页面应在保存未提交输入后刷新。

## 升级

先用原浏览器、原配置文件和原地址打开新版。如果 SQLite 为空，首次打开会自动导入该浏览器的 gitlife-v1 并保留原数据。若看见初始化界面而此前有记录，先检查浏览器和地址，暂勿创建新仓库。数据库非空时不会覆盖。可以通过原浏览器的旧版导出 JSON 再从新版 Settings → Backups and versions 导入。恢复会替换全部仓库，非空时先自动备份。导入仅使用自己信任的 GitLife 文件。

## 文件

默认数据位于 %LOCALAPPDATA%\GitLife\data，与源码分离。gitlife.db 是权威数据源，Repositories 内含各仓库的 README.md、TODO.md、diary、goals、releases 和 attachments。图片限 3 MB。Markdown 是供浏览和迁移的单向副本，外部修改不自动写回。程序发现同名文件已被手改且将被覆盖时，把原文保存在 external-edits。仅需阅读时可直接用 Obsidian 或 VS Code 打开 Repositories。

每次保存产生工作区版本，日记按内容哈希与父节点存储，共享相同前缀。修改前每天首次写入会生成 JSON 备份。Back up now 手动创建。导出 JSON 只含当前所有仓库，不含 API 密钥和旧版本历史。恢复历史版本会生成新节点，所有仓库一起恢复。单仓库从历史节点继续推演请在 diary 点 Fork。Network → Compare 对比共同前缀之后的非私密记录。

SQLite、Markdown、附件、备份均未加密，私密标签仅限制自动 Fork 和 AI 上下文。删除不清除旧版本和独立副本。请妥善保管文件。备份没有自动过期。存档请求限约 6400 万字符，较大存档保存可能短暂停顿。若需完整迁移，关闭服务后复制整个 data 目录。Windows 保护的密钥需在新账户重新设置。

## 使用

Add file 写日记，支持标题、粗体和列表预览。Issues 管理计划，手动 Generate PR 审查、修改、合并、撤销或创建平行模拟。Actions 支持手动、半自动、全自动，每轮最多 20 步，保持页面打开。停止不会撤销已发送请求。

头像 → Open terminal，或 Ctrl + 反引号。输入 help 查看命令。上下键切换历史，Tab 补全，Ctrl+L 清屏。仅运行 GitLife 命令。

头像 → AI connections。默认离线演示。DeepSeek 或兼容 API 可选择仅本页、Windows 加密保存或忘记已存密钥。已存密钥绑定精确服务地址并由当前 Windows 用户的 DPAPI 保护，留空可继续使用。ChatGPT 依赖 PATH 中的 Codex CLI 和独立登录。在线生成会发送要求、仓库简介、计划、近期六条普通记录及相关建议或 Issue。注意用量及隐私。

## 构建在线试用版

在项目目录执行 node build-demo.mjs，生成的 dist 文件夹可部署到静态网站。只发布其中的三个文件。

## 给 GitLife 写下一篇日记

在 life/diary 下按 YYYY-MM-DD-NN.md 命名，NN 为当天两位序号。首行写一级标题，空一行后用第一人称记录一次具体变化。只收录确认可公开的内容，勿放入用户数据或凭据。运行 node build-demo.mjs 后，新文章自动按日期进入首页。将 dist 中三个文件同步到 Zetyna.github.io 仓库的 gitlife/ 并提交，Pages 会发布新版。

