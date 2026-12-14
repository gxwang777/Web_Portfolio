# GitHub Pages

源码仓库根目录是 Ver_White。推送 main 后，GitHub Actions 自动执行 npm ci 和 npm run build，再将 dist 发布到 GitHub Pages。仓库 Settings → Pages 的 Source 选择 GitHub Actions。部署时自动读取 Pages 地址生成 canonical 和 sitemap.xml。自定义域名绑定后再运行一次 Publish portfolio。
本地使用 Node.js 24，运行 npm ci 和 npm start 预览源码。若要构建静态文件，运行 npm run build。发布包中的机器人使用无损压缩，浏览器需支持 DecompressionStream。
本地构建前另运行 npm install --prefix tools --no-save --package-lock=false --ignore-scripts sharp@0.34.5 以生成 WebP 和响应式缩略图。原始图片保留在 assets。
