# 🚀 部署指南 - GameHub 游戏平台

## 快速部署到 Vercel（推荐）

### 方法 1: 通过 Vercel 网站部署（最简单）

1. **访问 Vercel**: https://vercel.com
2. **登录/注册账号**（可以用 GitHub 账号）
3. **点击 "Add New Project"**
4. **导入 Git 仓库**:
   - 如果项目在 GitHub: 直接选择仓库
   - 如果项目在本地: 先推送到 GitHub

#### 推送到 GitHub 步骤:

```bash
cd /Users/shentong/Desktop/game-platform

# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit - GameHub Platform"

# 在 GitHub 创建新仓库后，添加远程仓库
git remote add origin https://github.com/你的用户名/game-platform.git

# 推送
git push -u origin main
```

5. **在 Vercel 配置**:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

6. **点击 "Deploy"**

7. **等待部署完成**（通常 2-3 分钟）

8. **获取网址**: 部署完成后会得到类似 `https://game-platform-xxx.vercel.app` 的网址

---

### 方法 2: 使用 Vercel CLI

```bash
# 1. 登录 Vercel
cd /Users/shentong/Desktop/game-platform
vercel login

# 2. 部署（会打开浏览器进行授权）
vercel --prod

# 3. 按照提示操作:
# - Set up and deploy? Yes
# - Which scope? 选择你的账号
# - Link to existing project? No
# - What's your project's name? game-platform
# - In which directory is your code located? ./
# - Want to override the settings? No

# 4. 等待部署完成，会显示部署网址
```

---

## 部署到其他平台

### Netlify

1. 访问 https://netlify.com
2. 登录并点击 "Add new site"
3. 选择 "Import an existing project"
4. 连接 GitHub 仓库
5. 配置:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. 点击 "Deploy site"

### Railway

```bash
# 1. 安装 Railway CLI
npm install -g @railway/cli

# 2. 登录
railway login

# 3. 初始化项目
cd /Users/shentong/Desktop/game-platform
railway init

# 4. 部署
railway up

# 5. 获取网址
railway domain
```

---

## 环境变量配置（可选）

如果需要连接真实的 Supabase 数据库，在 Vercel 项目设置中添加环境变量:

1. 进入 Vercel 项目 Dashboard
2. 点击 "Settings" → "Environment Variables"
3. 添加以下变量:

```
NEXT_PUBLIC_SUPABASE_URL=你的_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=你的_service_role_key
```

4. 重新部署项目

---

## 自定义域名（可选）

### 在 Vercel 添加自定义域名:

1. 进入项目 Dashboard
2. 点击 "Settings" → "Domains"
3. 输入你的域名（例如: `gamehub.com`）
4. 按照提示配置 DNS:
   - 添加 A 记录指向 Vercel IP
   - 或添加 CNAME 记录指向 `cname.vercel-dns.com`
5. 等待 DNS 生效（通常 5-30 分钟）

---

## 性能优化建议

### 1. 启用 Vercel Analytics

```bash
npm install @vercel/analytics
```

在 `app/layout.tsx` 添加:

```typescript
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 2. 启用图片优化

Vercel 自动优化 Next.js Image 组件，无需额外配置。

### 3. 启用 Edge Functions（可选）

在 API 路由中添加:

```typescript
export const runtime = 'edge';
```

---

## 故障排查

### 问题 1: 部署失败 - "Build failed"

**解决方案**:
```bash
# 本地测试构建
npm run build

# 如果有错误，修复后重新部署
```

### 问题 2: 页面显示空白

**解决方案**:
- 检查浏览器控制台错误
- 确保所有依赖都已安装
- 检查 `.env.local` 文件是否正确

### 问题 3: 图片加载失败

**解决方案**:
- 确保图片 URL 是 HTTPS
- 在 `next.config.js` 添加图片域名:

```javascript
module.exports = {
  images: {
    domains: ['images.unsplash.com', 'api.qrserver.com'],
  },
};
```

---

## 监控和分析

### Vercel Analytics

1. 进入项目 Dashboard
2. 点击 "Analytics" 标签
3. 查看:
   - 页面访问量
   - 性能指标
   - 用户地理位置

### Google Analytics（可选）

在 `app/layout.tsx` 添加:

```typescript
<Script
  src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"
  strategy="afterInteractive"
/>
<Script id="google-analytics" strategy="afterInteractive">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_MEASUREMENT_ID');
  `}
</Script>
```

---

## 成本估算

### Vercel 免费套餐包含:
- ✅ 无限部署
- ✅ 100GB 带宽/月
- ✅ 自动 HTTPS
- ✅ 全球 CDN
- ✅ 自动扩展

### 升级到 Pro（$20/月）获得:
- 1TB 带宽/月
- 优先支持
- 团队协作
- 高级分析

---

## 下一步

1. ✅ **部署完成** - 获取网址
2. 📱 **测试网站** - 在手机和电脑上测试
3. 🎨 **自定义内容** - 修改游戏、支付方式等
4. 📊 **添加分析** - 跟踪用户行为
5. 🚀 **推广** - 分享给用户

---

## 联系支持

- Vercel 文档: https://vercel.com/docs
- Next.js 文档: https://nextjs.org/docs
- GitHub Issues: 在你的仓库创建 issue

---

**祝部署顺利！🎉**
