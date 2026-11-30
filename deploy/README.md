# 阿里云 ECS 部署

一个 Docker 容器提供页面、静态资源和 `/api/sync`。默认只监听 Linux 宿主机的 `127.0.0.1`。本地模式继续使用 JSON；公网邮箱模式用内置 SQLite 保存账号、会话和各自的训练快照，不需要单独运行数据库容器。

## Docker 启动

在项目根目录，用 Docker Engine 和 Compose 插件启动。`network_mode: host` 依赖 Linux 宿主机；不需要发布任何端口。默认 `8787`，可在 `.env.deploy` 中修改 `PORT`。

```bash
cp .env.deploy.example .env.deploy
chmod 600 .env.deploy
export LEAN45_UID=$(id -u)
export LEAN45_GID=$(id -g)
install -d -m 0700 .lean45-data
docker compose up -d --build --wait
```

以上命令以普通用户执行。若使用 root 管理 Docker，请为容器指定一个非 root 的 UID/GID，并把数据目录所有权交给该 UID/GID。

可以在 Compose 的 `.env` 中保存 `LEAN45_UID`、`LEAN45_GID`、`LEAN45_DATA_DIR` 和 `LEAN45_ENV_FILE`，方便后续管理。`LEAN45_DATA_DIR` 也可以指向目录外的绝对路径。数据必须能由容器用户读写，部署配置和数据都不会打进镜像。

### 换服务器

1. 在旧服务器项目目录执行 `docker compose stop app`，避免备份期间有写入。对 `LEAN45_DATA_DIR` 对应的整个目录做备份，包含隐藏的 `.lean45-sync.json` 和可能存在的 `.previous`，并单独保留部署配置。需要避免中断旧服务时，可先复制当前快照做恢复测试，再在切换时停止旧容器并重做一次备份。
2. 使用 SSH 等加密方式把数据和部署配置转到新服务器。恢复数据目录的拥有者为新服务器配置的 UID/GID，目录权限 `0700`；配置文件保留 `0600`。
3. 用相同的源码和 Docker 配置启动，执行 `docker compose up -d --build --wait`。确认容器健康后再切换访问入口，不要让新旧容器同时写同一目录。

## HTTPS 接入（可选）

不用公网域名时，可以加入 Tailscale 容器并由账号本人授权。`deploy/compose.tailscale.yaml` 是 Compose 扩展；先以 `0700` 创建 `LEAN45_TAILSCALE_DIR`（默认项目内的 `.lean45-tailscale`），再启动扩展中的 `tailscale` 服务。此目录包含设备登录凭据，不要纳入 Git 或健身数据备份。设备授权本身不会开放网页；需要另外配置私有 HTTPS 入口，并限制到指定账号。

有受信任的 HTTPS 入口后，在应用环境文件设置 `LEAN45_CLOUD_ORIGIN` 和 `LEAN45_PROXY_KEY`，然后重建容器。代理必须在认证后转发原始 `Host` 并覆盖 `X-Lean45-Proxy-Key`；密钥可用 `openssl rand -hex 32` 生成。不要公开 Node 的端口。

`deploy/Caddyfile.example` 是 Caddy 的参考配置。接入现有代理时，不要覆盖其他站点；核对上游端口，验证未登录访问返回 `401`，登录后「记录与打卡」显示云端同步状态。

### `fit.vivatrip.cn` 部署

本机的部署模板位于 `deploy/nginx/`。Docker 应用监听宿主机的 `127.0.0.1:18787`。现有的 `viva-nginx` 容器管理公网 80/443，使用独立的 `zz-lean45-fit.conf` 提供 HTTPS 和浏览器登录；通过宿主机 `lean45-fit.socket` 和 `lean45-fit.service` 把请求送到 Docker 应用，不需要开放 `18787`。

- 首次部署时先以 `fit-http.conf` 接收 Let’s Encrypt 的 HTTP 校验，在 `/opt/viva/nginx/html` 上用 Certbot webroot 模式签发证书，再切换到 `fit-https.conf`。保留其他站点配置和默认站点顺序。
- Certbot 配置、工作目录和日志分别放在 `/etc/lean45-fit-letsencrypt`、`/var/lib/lean45-fit-letsencrypt`、`/var/log/lean45-fit-letsencrypt`。`lean45-fit-cert.timer` 仅续期该域名；安装脚本检查 Nginx 配置后平滑重载。
- 套接字和 Nginx 私有文件放在 `/opt/viva/nginx/ssl/.lean45-fit`，不是网页根目录。迁移时核对 Nginx 工作进程的 GID（当前为 `101`）；目录应为 `0710`，套接字为 `0660`，`htpasswd` 为 `0640`，代理密钥配置和 TLS 私钥仅 root 可读。通过安全渠道迁移私密文件，或在新机重新生成；不要提交到 Git。
- 要保留现有训练记录，备份 `/var/lib/lean45-private`，并额外保管 `/etc/lean45-private/server.env`。切换解析前，核对登录前后 HTTP 状态、后端端口未公开、API 可读以及云端记录完整。

### 启用多账号邮箱登录

1. 在服务端的私有 `server.env` 里填写 `LEAN45_AUTH_MODE=email`、发件地址 `LEAN45_MAIL_FROM` 和 Resend 发信密钥 `LEAN45_RESEND_API_KEY`。密钥只放在服务器的 `0600` 文件里；发件地址使用已验证的发信域名。旧的 `LEAN45_LOGIN_EMAIL` 不再使用。
2. 备份数据目录，并在旧站进入维护状态、不再接受写入后，把旧云端快照归到已确认的站长邮箱。命令在 Compose 目录运行：`docker compose run --rm --no-deps app node deploy/import-legacy-account.mjs owner@example.com`。首次导入不会覆盖已有记录；原 `.lean45-sync.json` 保留，只能归属到一个账号，重复执行不会重导。
3. 启动邮箱模式，保留 Basic 保护进行真实邮件测试（用 `fit-https.conf` 传递 Nginx 看到的客户端 IP）。验证两个邮箱各自能登录和同步，旧训练仅在站长账号里可见。通过后切换到 `fit-email-https.conf`，执行 `nginx -t` 后重载。匿名访问 `/` 应跳转 `/login`，访问 `/api/sync` 应返回 `401`。

`/api/sync` 从会话识别账号，只读取或写入该账号。请求还必须由页面带上 `X-Lean45-Account`；旧页面与当前会话不匹配时得到 `412`，需重新加载。浏览器缓存和冲突备份也按账号隔离；旧的单用户浏览器缓存不会自动上传到新账号。

首次使用走 `/register`，已有账号走 `/login`。迁入旧训练记录的站长邮箱已经是账号，直接登录即可。两个入口都使用发到邮箱的验证码，不设置密码。训练页右上角可以退出登录。

验证码有效期 10 分钟，最多试错 5 次，每个邮箱 24 小时最多发送 4 次，并另有 IP 和全站配额。会话最长 14 天，退出即失效；应用重启不影响有效会话，但尚未使用的验证码需要重新获取。

换服务器时，停止应用后备份整个持久化目录（含 `.lean45-accounts.sqlite`）并私下转移环境配置。不要把 SQLite、JSON 快照或密钥提交到 Git。回退时先恢复 Basic 的 Nginx 配置，再回退应用环境；邮箱模式期间产生的记录留在 SQLite，不会回写旧 JSON。

## 旧版 Basic 同步迁移

在电脑原来的浏览器打开「记录与打卡」并点「立即同步」。页面显示「本机已同步」后，从本项目目录运行：

```powershell
node deploy/migrate-sync.mjs https://exercise.example.com 你的登录名
```

按提示输入云端密码，密码不会显示。脚本检查未登录访问是否被拦截，只向空云端写入，并读回校验。如果云端已经有不同的数据，脚本会停止，不覆盖；本机文件始终保留。迁移成功后，在电脑和手机都用云端地址登录。
