# 羽球雙打輪轉模擬器

純 HTML / CSS / JavaScript 的雙打跑位 + 站姿 + 持拍手演練模擬器。

## 線上試玩

- 單檔版 (推薦, 手機可用): [`standalone.html`](./standalone.html)
- 多檔版 (開發用): [`index.html`](./index.html)

## 功能

- 情境演練模式: 10 個典型對手球路 (殺 / 切 / 高遠 / 平抽 / 網前 / 推 / 撲),
  系統評分你方兩位站位是否正確
- 自由對打模式: 全 4 位球員 (我方 + 對手) 都可拖曳, 點球場任意處出招
- 球員設定: 每位可切換「右手 / 左手」與「準備 / 防守 / 弓步」站姿
- 球場按 BWF 雙打標準尺寸繪製 (6.10m × 13.40m)

## 本機開啟

```
python -m http.server 8765
# 開 http://localhost:8765/standalone.html
```

或把 `standalone.html` 單檔傳到手機直接開啟。
