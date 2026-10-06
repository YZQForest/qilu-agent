# 公网服务器部署记录

部署日期：2026-10-06。首选入口：[sereinyyzz.online](https://sereinyyzz.online)，工作台：[/app](https://sereinyyzz.online/app)。服务器地址：45.32.24.155。使用本机 SSH 配置别名 `ssh serein` 登录，本文不保存凭据。

## 当前部署

- 桌面源码：`/Users/yzq/Desktop/ai 素养大赛 web/qilu-agent`；服务器源码：`/opt/qilu-agent/source`。两处使用相同 Git 提交，并核对全部受版本控制文件的 SHA-256。
- Debian 13，沿用既有 Docker、Nginx 和 Cloudflare Tunnel。HTTPS 由现有隧道入口提供，未占用既有 443 服务。
- 当前镜像 `qilu-agent:20261006-atelier-final`，容器 `qilu-agent`。只绑定 `127.0.0.1:3100`，通过 Nginx 80 端口提供页面。
- Compose：`/opt/qilu-agent/compose.yaml`。非 root、只读根目录、自动重启、健康检查、192 MB 内存与 0.5 CPU 上限。
- Nginx 配置：`/etc/nginx/sites-available/qilu-agent`。仅信任本机隧道传来的 HTTPS 协议信息，使模型代理正确校验 HTTPS Origin；直连 HTTP 不被标记为 HTTPS。
- 修改前的 Compose、Nginx 与运行状态保存在 `/opt/qilu-agent/backups`。旧镜像 `qilu-agent:20261006-harvest-3`、`qilu-agent:20261006-final` 和 `qilu-agent:20261006-02` 保留用于回退。
- 未修改原 443、8080、8081、8082、8090 服务配置，未重启旧容器、sing-box 或 filebrowser。Nginx 通过配置检查后平滑 reload。

## 构建与更新

本轮在服务器完整源码上安装锁定依赖、完成类型检查与十项测试，并生成 Node 生产运行包。服务器内存较小，构建容器使用 768 MB 内存上限、1536 MB 内存加交换空间上限、0.75 CPU，Node 堆上限 560 MB；运行容器仍为 192 MB。

```bash
cd /opt/qilu-agent/source
docker run --rm --memory=768m --memory-swap=1536m --cpus=0.75 \
  -e NODE_OPTIONS=--max-old-space-size=560 \
  -v /opt/qilu-agent/source:/app -w /app node:22-bookworm-slim \
  node scripts/package-vps.mjs
docker build -t qilu-agent:新的版本标签 .vps-release
```

先以独立临时端口验证新镜像，再更新 Compose 的 image 并执行 `docker compose -f /opt/qilu-agent/compose.yaml up -d`。不要覆盖正在使用的镜像标签。运行包不包含 API Key、本地草稿、环境文件或服务器密码。

## 运维与回退

```bash
docker compose -f /opt/qilu-agent/compose.yaml ps
docker logs --tail 100 qilu-agent
docker stats --no-stream qilu-agent
nginx -t
```

需要回退时，将 Compose 的 image 恢复为 `qilu-agent:20261006-harvest-3`，再执行 `docker compose -f /opt/qilu-agent/compose.yaml up -d`，核对健康状态。不要停止整台服务器或其他 Compose 项目。Nginx 的 HTTPS 协议转发修复可以保留；完整撤销配置时使用本轮备份并先执行 `nginx -t`。

## 实际验收

- 从服务器经公网 HTTPS 检查首页、工作台、案例、项目、内容检查、模型、设置、工作室、说明与六个平台，共 15 个地址均返回 200；证书校验未关闭。
- 实际生产容器通过 SSH 本机端口转发进行浏览器操作，核对首页至项目、平台编辑、事实复核、优化记录弹窗及素材弹窗至工作室的跳转。该方式操作服务器构建产物，并非本地开发副本。
- 本机网络对公网域名的 curl 和浏览器直连发生超时；Python 默认请求曾得到 403，而服务器 curl 请求成功。因此不声称完成公网域名浏览器回归，也未擅自修改 Cloudflare 策略。
- 容器健康检查通过，最终复验观测内存约 54 MB。cloudflared、nginx、sing-box、filebrowser 均为 active；8080/8081/8082/8090 返回 302/200/200/200。
- 原有 HTTP IP 入口保留；输入真实模型密钥时使用 HTTPS 域名。未配置真实模型密钥，本轮没有真实供应商调用或平台发布验收。

完整功能记录见 [ACCEPTANCE.md](./ACCEPTANCE.md)。
