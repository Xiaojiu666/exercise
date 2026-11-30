# LEAN 45 · 居家训练日志

打开 **http://127.0.0.1:8787/**，或双击本目录的 `打开 LEAN 45 网站.url`。若服务没有运行，先双击 `start-lean45.vbs`。服务只监听本机；`status-lean45.cmd` 与 `stop-lean45.cmd` 可查看或停止服务。

## 日常使用

1. **学动作**：首页有当天的动作卡，「动作教程」有 36 个动作，可以按类别、是否新增或已学筛选，也支持按别名搜索。每个动作有起止姿势、中文步骤、常见错误和更简单的替代；部分另附视频或参考。站内示意和文字无需外网。新增动作是选学内容，不会增加每日计划的组数。
2. **跟着练**：进入「每日训练」，先做列出的热身，再开始逐组计时。每组完成后点一下；有设置组间休息的动作会自动倒计时。退出可保留当天进度。
3. **记录和打卡**：结束跟练会自动计入历史与日历，也可补记实际分钟数。体测按日期记录，可更新当天读数，未测项目留空。饮食按日期记录三餐和备注。

## 每周安排

| 星期 | 安排 | 预留时间 |
| --- | --- | --- |
| 周一 | 轻松恢复 | 45 分钟 |
| 周二 | 全身力量 A：蹲、推、拉 | 50 分钟 |
| 周三 | 低冲击有氧 | 45 分钟 |
| 周四 | 全身力量 B：髋铰链、上肢与可选握力 | 50 分钟 |
| 周五 | 主动恢复 | 45 分钟 |
| 周六 | 室内有氧 | 45 分钟 |
| 周日 | 全身基础：动作入门与核心 | 45 分钟 |

只需要现有的两只 8 kg 哑铃、瑜伽垫和可选的 30 kg 握力棒。时长包含热身和放松，是预留时间，不必硬凑。前几次每个力量动作先做 1–2 组，太重就用徒手或轻水瓶；恢复日也可以缩短或休息。出现刺痛、眩晕或持续不适时停止训练；本网站不作医疗判断。

## 保存位置

体测、训练打卡、已学动作、饮食和当天的跟练进度会保留在当前浏览器。当网站由本机的 `server.mjs` 提供时，浏览器会自动将记录同步到这台电脑的 `.lean45-sync.json`，同一台电脑的其他浏览器也可以读取。第一次请打开原来有记录的浏览器和网址；「记录与打卡」显示同步状态、提供手动同步及 JSON 导出。直接打开 HTML 或部署到静态站点时仍只保存于浏览器。

本机同步不需要账号，不上传、不跨设备；请勿将同步文件或其备份放到公开仓库。两个浏览器同时改动时会保留双方，直到用户选择使用哪份记录。选择浏览器记录会在电脑上保留 `.lean45-sync.json.previous`，选择电脑记录则可在当前浏览器导出冲突备份。

可选的本机初始资料 `.lean45-local.json` 不纳入 Git。它仅供本机服务初始化尚无浏览器记录的页面，不会覆盖已保存的记录。

网页、静态资源和 `/api/sync` 可以部署到同一个 Docker 容器；数据通过独立目录保留。启动、备份及 HTTPS 接入见 [ECS 部署说明](deploy/README.md)。

## 项目文件

`index.html` 为页面入口，`app.js` 处理交互和存储，`starter.js` 包含新手计划与教程示意，`guide-library.js` 包含扩展教程，`charts.js` 绘制身材趋势，`styles.css` 与 `workspace.css` 提供样式。`data.js` 保留旧计划，供已有训练历史和未完成的旧训练读取；`server.mjs` 提供本地静态服务。

用 `node --test tests/sync.test.mjs` 可验证本机和云端同步。

首页摄影配图：`training-hero.webp`。使用内置 imagegen 生成并转存为 WebP；提示词如下：

> Use case: photorealistic-natural. Asset type: wide editorial banner background for a Chinese home fitness workout dashboard, no text. Landscape 3:2 photograph. Warm natural morning sunlight entering the right side of a modern home workout room, athletic East Asian adult man with short dark hair wearing a plain dark charcoal training t-shirt and black shorts sitting thoughtfully on the edge of a low bench after training, elbows relaxed near knees, right side of the composition, a pair of black hex dumbbells and rolled sage green yoga mat near the floor beside him on the right. Left 48% is clean, dark charcoal shadowed wall used for overlaying white website text, with subtle realistic texture and breathing room, subject contained in right third, dramatic but natural chiaroscuro. Premium independent fitness editorial, clean restrained composition, muted black olive and warm cream colors, no gym machines. No text, no watermark, no logos, no graphic overlays. This is decorative editorial photography, not an exercise pose demonstration.
