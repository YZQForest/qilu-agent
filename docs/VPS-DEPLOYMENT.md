# 公网服务器部署记录

部署日期：2026-10-06。入口：http://45.32.24.155/ 。工作台：http://45.32.24.155/app 。

## 当前部署

- Debian 13，既有 Docker / Nginx。
- 独立目录 `/opt/qilu-agent`，运行包 `/opt/qilu-agent/releases/20261006-02`。
- 镜像 `qilu-agent:20261006-02`，容器 `qilu-agent`，非 root 运行；01 版本保留可回退。
- Compose：`/opt/qilu-agent/compose.yaml`，自动重启、健康检查、192 MB 内存与 0.5 CPU 上限、只读根文件系统。
- 后端只绑定 `127.0.0.1:3100`，Nginx 新增 80 端口反向代理。
- Nginx 配置：`/etc/nginx/sites-available/qilu-agent`。
- 原 Nginx 完整备份：`/opt/qilu-agent/backups/nginx-before-20261006`。
- 没有修改原 443、8080、8081、8082、8090 服务配置，没有重启旧容器、sing-box 或 filebrowser。Nginx 使用 reload 平滑加载。
- 本部署使用 Node 生产服务，不依赖 Sites 登录或 Cloudflare Worker。原 Sites 版本仍独立存在。

## 更新

本地先执行 `node scripts/package-vps.mjs`。该命令生成 Node 构建及 `qilu-vps-release.tar.gz`，不会打包 API Key、草稿、源环境变量或服务器密码。普通 `npm run build` 仍使用原 Sites 构建路径。

通过 SSH/SCP 上传运行包到新版本目录，使用包内 Dockerfile 构建新标签；修改服务器 Compose 的 image，再执行 `docker compose -f /opt/qilu-agent/compose.yaml up -d`。保留旧镜像可切回旧标签。更新前复验健康检查及现有服务。

## 运维与撤回

```bash
docker compose -f /opt/qilu-agent/compose.yaml ps
docker logs --tail 100 qilu-agent
docker stats --no-stream qilu-agent
nginx -t
```

撤回本网站可执行：

```bash
rm /etc/nginx/sites-enabled/qilu-agent
nginx -t && systemctl reload nginx
docker compose -f /opt/qilu-agent/compose.yaml down
```

仅移除本网站入口与容器，原 Nginx 配置及其他服务保留。

## 验收与边界

公网 13 个主要页面均 HTTP 200；检查 JS/CSS 资源与 API 请求格式、来源校验。容器健康检查通过，观测内存约 78 MB。旧服务 8080/8081/8082/8090 在前后分别返回 302/200/200/200；原进程 PID 与旧容器启动时间一致。

当前 IP 入口为 HTTP，适合 Demo 展示。浏览器到服务器之间没有 TLS 加密，请勿在此入口输入真实 API Key 或敏感素材；真实模型使用可继续在原 HTTPS Sites 入口进行。443 已由原有服务使用，本次没有接管。后续 HTTPS 需要规划独立域名与现有 443 服务的共存方式。

服务器密码未写入仓库、镜像、Compose 或运行包。浏览器自动验收工具此轮两次超时，公网 HTTP、静态资源与服务器健康检查已经完成；不声称此轮完成全部浏览器交互验收。
