# PDF转换工具 - 部署指南

## 项目结构

```
e:\PDF项目\
├── src/                    # 前端源代码
├── backend/                # 后端API服务
├── package.json            # 前端依赖
├── vite.config.ts          # Vite配置
├── vercel.json             # Vercel部署配置
└── README.md               # 本文件
```

## 部署方案

本项目采用前后端分离部署：
- **前端**: Vercel (免费)
- **后端**: Railway (免费额度)

---

## 一、前端部署到Vercel

### 1. 准备工作
- 注册 [Vercel](https://vercel.com) 账号
- 将代码推送到GitHub

### 2. 部署步骤

#### 方式一：通过Vercel网页
1. 登录 [Vercel](https://vercel.com)
2. 点击 "Add New" → "Project"
3. 导入你的GitHub仓库
4. 配置项目：
   - **Framework Preset**: Vite
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 点击 "Deploy"

#### 方式二：通过CLI
```bash
# 安装Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
cd e:\PDF项目
vercel

# 生产环境部署
vercel --prod
```

### 3. 配置环境变量
在Vercel项目设置中添加：
- `VITE_API_URL`: 后端API地址（Railway部署后填入）

---

## 二、后端部署到Railway

### 1. 准备工作
- 注册 [Railway](https://railway.app) 账号
- 确保backend目录有 `requirements.txt` 和 `railway.toml`

### 2. 部署步骤

#### 方式一：通过Railway网页（推荐）
1. 登录 [Railway](https://railway.app)
2. 点击 "New Project"
3. 选择 "Deploy from GitHub repo"
4. 选择你的仓库
5. 设置 **Root Directory** 为 `backend`
6. 点击 "Deploy"

#### 方式二：通过CLI
```bash
# 安装Railway CLI
npm i -g @railway/cli

# 登录
railway login

# 部署
cd e:\PDF项目\backend
railway init
railway up

# 添加域名
railway domain
```

### 3. 获取后端地址
部署完成后，Railway会提供一个域名，如：
`https://pdf-converter-backend.up.railway.app`

---

## 三、连接前后端

### 1. 更新前端环境变量
在Vercel项目设置中：
1. 进入 Settings → Environment Variables
2. 添加或更新 `VITE_API_URL`
3. 值设为Railway后端地址
4. 重新部署前端

### 2. 验证部署
- 访问前端域名，测试功能
- 访问后端 `https://你的后端域名/health` 检查健康状态

---

## 四、域名配置（可选）

### 使用自定义域名

#### Vercel自定义域名
1. 在Vercel项目设置中添加域名
2. 按提示配置DNS解析

#### Railway自定义域名
1. 在Railway项目设置中添加域名
2. 配置DNS CNAME记录

---

## 常见问题

### Q: 部署后API请求失败？
检查以下几点：
1. 后端是否正常运行（访问 /health）
2. CORS配置是否正确
3. 环境变量是否设置正确

### Q: 如何查看日志？
- **Vercel**: 项目 → Deployments → 点击部署 → Logs
- **Railway**: 项目 → 点击服务 → Logs

### Q: 如何更新部署？
推送代码到GitHub，Vercel和Railway会自动重新部署。

---

## 本地开发

```bash
# 前端
npm install
npm run dev

# 后端（另一个终端）
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8080
```