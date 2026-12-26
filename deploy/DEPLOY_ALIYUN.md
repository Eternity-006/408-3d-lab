# 阿里云 ECS 静态部署指南（5 分钟上线）

本项目是纯前端静态站点（React + Three.js），打包后零后端依赖，阿里云 **1 核 2G 轻量应用服务器 / ECS** 即可流畅承载大量并发访问。

## 1. 本地打包
在项目根目录运行：
```bash
npm run build
```
生成的静态文件全部在 `dist/` 目录中（已配置 Vite 分包：`three-vendor` / `react-vendor` / 业务代码独立缓存）。

## 2. 服务器安装 Nginx 并创建目录
登录阿里云服务器（Ubuntu / Debian 示例；Alibaba Cloud Linux / CentOS 将 `apt` 换为 `dnf` 或 `yum`）：
```bash
sudo apt update && sudo apt install -y nginx
sudo mkdir -p /var/www/coa-408-3d-lab
```

## 3. 上传构建产物与 Nginx 配置
在本地 PowerShell 中执行（把 `<你的服务器IP>` 替换为公网 IP）：
```powershell
scp -r dist/* root@<你的服务器IP>:/var/www/coa-408-3d-lab/
scp deploy/nginx.conf root@<你的服务器IP>:/etc/nginx/conf.d/coa-408-3d-lab.conf
```
然后在服务器检查并重载 Nginx：
```bash
# Ubuntu 若默认站点占用了 80 端口，可先取消链接 default：
# sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

## 4. 阿里云安全组放行端口
在阿里云控制台 → **云服务器 ECS → 安全组 → 入方向规则**，放行：
- **TCP `80`**（HTTP）
- **TCP `443`**（后续配 HTTPS 用）

完成后直接在浏览器访问 `http://<你的服务器IP>` 即可！

## 5. （可选）绑定域名与免费 HTTPS
如果有已备案域名指向该服务器 IP，一条命令自动签发 Let's Encrypt 免费 SSL 证书：
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```
