# Tokyo 服务器部署记录

原 Tokyo VPS 已停用。以下记录供重新部署时参考。

2026-11-11 从源码 `851ed0d` 构建并迁移至 Tokyo（`45.77.29.172`）。访问入口：[qiluaiwork.xyz](https://qiluaiwork.xyz/)；[智能体工作台](https://qiluaiwork.xyz/app)。域名 A 记录直指服务器，HTTPS 使用 Let's Encrypt。

- 源码：`/opt/qilu-agent/source`。运行包：`/opt/qilu-agent/runtime`。Node.js 22.22.0 位于 `/opt/qilu-agent/toolchain`，官方归档已校验 SHA-256。
- `qilu-agent.service` 以独立非 root 账号运行，开机启动，仅监听 `127.0.0.1:3100`。
- Nginx 80 端口保留 ACME 验证路径，其余网站请求跳转 HTTPS。Nginx 在 443 根据 TLS 域名分流：`qiluaiwork.xyz` → `127.0.0.1:3443`（网站 HTTPS），其他连接 → `127.0.0.1:14444`（原 sing-box）。原代理客户端仍使用原公网端口。
- 网站 Nginx 配置：`/etc/nginx/sites-available/qiluaiwork.xyz`。TLS 分流：`/etc/nginx/qilu-stream.conf`。原配置备份：`/opt/qilu-agent/backups/tokyo-initial`，仅 root 可读。
- `certbot.timer` 负责续签，成功续签后由 `/etc/letsencrypt/renewal-hooks/deploy/qilu-nginx-reload` 检查并重载 Nginx。

验收：10 项核心测试、生产构建及 185 个受版本控制文件的 SHA-256 核对通过。使用域名与有效证书通过公网地址检查，15 条页面路由均返回 200；模型接口空请求返回预期的 400。证书模拟续签通过。原代理后端运行正常，原 TLS 域名握手通过。未使用真实模型 API Key。

更新时重新执行 `node scripts/package-vps.mjs`，备份运行包后替换 `runtime`，执行 `systemctl restart qilu-agent`。单独更新网站无需重启 Nginx 或 sing-box。旧服务器部署记录仅供历史参考。

## 站点内置 DeepSeek

访客不需要配置。运行服务使用 systemd 的 `LoadCredential=deepseek-api-key:/etc/qilu-agent/deepseek-api-key`。凭据由管理员在服务器准备，文件权限 0600，不包含在源码或运行包中。网站的同源模型路由固定调用 DeepSeek Flash，思考档位为 `low`。模型故障时提供明确标注的本地模板。
