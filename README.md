# 設備通識學堂

完整公開教材：三科圖文課程、分章影片、離線實作、開卷測驗、瀏覽器內學習進度、工具書及帶教資源。練習使用虛構資料，不連正式設備。

[開啟網站](https://campcool.github.io/sgut-academy-public/)

## 發版驗收

本機預覽方式見 [改善順序](IMPROVEMENT-ORDER.md)。從網站目錄執行以下指令。第二項需要 Python Playwright 與 Chromium，僅供開發測試，網站本身不依賴這些套件。

```sh
node scripts/check-release.mjs http://localhost:8000/sgut-academy-public/
python scripts/check-search.py http://localhost:8000/sgut-academy-public/
```

新增課程時也要更新 release.json 與搜尋索引。網站版使用發版日期，個別影片的章節版保留最後修訂日期。測試涵蓋分享網址、關鍵字排序、白板獨立網址、查無結果、單筆資料錯誤及索引無法載入。
