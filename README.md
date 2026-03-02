# DeployFlow

企业级 CI/CD 部署管理平台，支持流水线编排、主机管理、环境变量配置、Nginx 配置推送、自动化测试等功能。

## 项目结构

```
deployFlow/
├── webui/          # 前端 Web 控制台
├── api/            # 后端 API 服务 (TODO)
└── agent/          # 部署 Agent (TODO)
```

## WebUI

技术栈：React 19 + TypeScript + Vite 7 + Tailwind CSS + shadcn/ui

### 环境要求

- Node.js >= 18
- npm >= 9

### 环境变量

| 变量 | 说明 | 默认值 |
|---|---|---|
| `VITE_API_BASE_URL` | API 基础路径 | `/api` |
| `VITE_ENABLE_MOCKS` | 启用 MSW Mock 数据 | 开发环境 `true`，生产环境 `false` |

### 本地开发

```bash
cd webui
npm install
npm run dev
```

开发模式默认启用 MSW Mock，浏览器控制台会输出 `[MSW] Mocking enabled`，所有 `/api/*` 请求由 Mock 拦截返回模拟数据，无需后端服务。

### 生产构建

```bash
cd webui
npm run build
```

产物输出到 `webui/dist/`，可部署到任意静态服务器。构建时 MSW 代码会被 tree-shake 移除。

### 部署

将 `dist/` 目录部署到 Web 服务器，配置反向代理将 `/api/*` 转发到后端服务即可。Nginx 示例：

```nginx
server {
    listen 80;
    server_name deployflow.example.com;

    root /path/to/webui/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://backend:8080;
    }
}
```
