# 新服务器迁移记录（2026-10-30）

旧服务器 `45.32.24.155` 已由用户删除。用户指定 Codex 远程项目 `ai web`，该项目连接 `forestali`，目标为 `8.159.144.2`，工作区 `/root`。

## 新部署方式

- 源码：`/opt/qilu-agent/source`，迁移基线 `851ed0d`。
- 运行包：`/opt/qilu-agent/runtime`。
- 独立 Node.js 22.22.0 工具链：`/opt/qilu-agent/toolchain/node-v22.22.0-linux-x64`，官方归档经 SHA-256 校验。
- systemd 服务：`qilu-agent.service`；非 root 用户 `qilu-agent`；内存上限 384 MB；只读系统和独立临时目录；开机启动。
- 网站监听 80 端口，现有 ShanghaiBridge 的 443 端口保持不变。
- 旧的 `VPS-DEPLOYMENT.md` 是已删除服务器的历史记录；其 Docker 镜像及路径不代表新服务器已安装 Docker/Nginx。

## 构建与运维

```sh
export PATH=/opt/qilu-agent/toolchain/node-v22.22.0-linux-x64/bin:$PATH
cd /opt/qilu-agent/source
npm ci --no-audit --no-fund
NODE_OPTIONS=--max-old-space-size=768 node scripts/package-vps.mjs
# 更新前备份当前 runtime，再将新 .vps-release 复制到 runtime。
systemctl restart qilu-agent
systemctl status qilu-agent --no-pager
journalctl -u qilu-agent -n 80 --no-pager
```

## 域名恢复待办

用户确认本机没有旧 Cloudflare Tunnel 凭据。需在 Cloudflare 后台获取可用连接器配置，并在新服务器连接隧道，将 `sereinyyzz.online` 的服务指向 `http://localhost:80`。域名恢复前，HTTP IP 入口仅用于查看和示例验证，不输入真实模型密钥。不得将隧道令牌、服务器密码或模型密钥写入本记录。
