# 羽局记 PWA 网页 App

这是一个可以放到 iPhone 主屏幕的羽毛球记录网页 App。

## 功能

- 记录羽毛球局
- 自动计算 AA
- 记录球友
- 本月胜率、花费、常去球馆统计
- 一键生成约球文案
- 一键生成本月报告
- 本地保存数据
- 支持 PWA：上传到 HTTPS 网站后可以添加到 iPhone 主屏幕

## 本地预览

在这个文件夹里打开命令行：

```bash
python -m http.server 8080
```

然后浏览器打开：

```text
http://localhost:8080
```

## 放到 iPhone 桌面

必须先把整个文件夹上传到一个 HTTPS 网址，例如 Netlify、Vercel、GitHub Pages 或自己的服务器。

然后在 iPhone 上：

1. 用 Safari 打开网页地址
2. 点底部分享按钮
3. 点「添加到主屏幕」
4. 桌面会出现「羽局记」图标

## 注意

数据保存在浏览器本地 localStorage 里。换手机、清浏览器数据、换域名后，原来的记录不会自动同步。
