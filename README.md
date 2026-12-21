# 圣杯 · 掷筊求签

uni-app（Vue 3）项目：掷筊问事、分神明求灵签、每日运势。先发布 H5，之后打包微信小程序。

- 签文数据：`data/qian/<神明>.json`，格式见 [data/README.md](data/README.md)
- `npm run build:data`：校验数据，生成 `data/qian.sqlite` 和前端 JSON
- `npm run dev:h5` / `npm run build:h5`：H5 开发与构建
- `npm run build:mp-weixin`：微信小程序构建（含包体检查）。打包、隐私设置和审核风险见 [docs/mp-weixin.md](docs/mp-weixin.md)

签诗为传统民间流传文本；释义为本项目自撰，仅供娱乐与传统文化学习。

## 手机安装和离线使用

用 Safari 或 Chrome 打开[圣杯](https://minglu-prime.github.io/shengbei/)，首次联网加载完成后再离线使用。iPhone 从分享菜单选择“添加到主屏幕”，Android 从浏览器菜单选择“安装应用”或“添加到主屏幕”。从桌面图标启动，全屏效果取决于系统支持。安装后请联网打开一次，确保独立应用也完成缓存。

H5 生产构建会生成安装清单和离线缓存，开发模式不注册 Service Worker。更新后联网访问并关闭所有已打开的圣杯窗口，再启动即可切换版本。运行 `npm run build:h5` 后用 `node --test scripts/pwa.test.mjs` 检查安装资源和缓存清单。
