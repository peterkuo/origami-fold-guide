# 專案交接（origami-fold-guide）

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**

## 目標與使用情境
- Top 100 公投榜 **#097 互動步驟摺紙指南 Origami Guide**（對標 Origami Paper / Paperama / 摺紙大全）。
- 80/20 純淨核心：免登入、零插頁廣告、無內購鎖定、100% 純前端離線可用。內建 6 款經典摺紙分步圖解與互動 2D 摺痕展開圖（標示山線／谷線／參考線），支援點擊線段反查跳轉步驟、圖層篩選、翻面檢視、匯出 SVG 與一鍵 JSON 備份。
- 目標裝置：全裝置 RWD（桌面 `1280×800` 雙欄單屏並排；手機 `390×844` 分段切換「步驟圖解／摺痕展開圖」，按鈕達觸控尺寸）。

## 使用者已確認的偏好、專案例外及原因
- 使用者當次明確授權一次完成實作、自動化驗證、本機 Git 首次提交、填妥 18 語系 `tools/directory-names.json`、登記 Local `catalog.mjs` 與釋放鎖，無須中途詢問「要開始實做嗎？」或「要不要 git？」。
- 嚴守新 App 首發 GH 單線解耦規範：本對話未執行 `gh repo create`、未等待 `gh-throttle.mjs`、未推送 GitHub、未異動 `webApps` 公開清單。
- 類別：**(C) 可泛化全球工具**（不加 `data-region` 標記）。
- 試作發表標記：**`v001 · Beta`**（繁中 `zh-TW`＋英文 `en` 雙語完整步驟內容，18 語系 UI 外殼與 18 語系公開目錄名稱已填齊；其餘 16 語系步驟文字待轉正前補齊並跑 Persona QA）。
- 分享按鈕（R053）：因具 `?model=&step=&lang=` 深連結參數分享動機，置於主頁頁首右側。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：主頁面語意結構、安全區留白、`<!-- web:head -->` / `<!-- web:install -->` 區塊與 `？` 說明對話框。
- `style.css`：低彩度和紙視覺風格（藍染、朱紅、抹茶、牛皮、灰青 5 色紙張）、邏輯屬性支援 RTL、無 `@import` / `url(`。
- `models.js`：6 款經典模型（`crane` 12 步、`boat` 8 步、`kabuto` 7 步、`plane` 7 步、`fortune` 8 步、`frog` 10 步）之 SVG 步驟圖與展開圖幾何座標。
- `app.js`：零依賴狀態控制、安全 DOM SVG 渲染、互動展開圖（同步／篩選／翻面／縮放／點選跳轉／匯出 SVG）、自動播放、鍵盤快捷鍵與 JSON 備份匯入匯出。
- `locales.js`：完整 18 語系 UI 外殼＋完整 `en` / `zh-TW` 步驟與說明翻譯。
- `site.js`：SW 雙快取模式隔離（瀏覽器自動查版 vs 主畫面手動更新）與 GoatCounter `/origami-fold-guide/` 統計（排除所有 URL 參數、本機與離線）。
- `sw.js`、`download.js`、`versions.js`、`history/index.json`（`[]`）：標準範本離線與歷史架構，`sw.js` 已納入 `./models.js`。
- `tools/icons.mjs`：純 Node.js `zlib` 繪製原創幾何紙鶴圖示（180 / 192 / 512 px PNG）。
- `tools/directory-names.json`：已填妥全 18 語系在地名稱。
- 本機儲存鍵：`origami-fold-guide.language`、`origami-fold-guide.state`（僅使用 `getItem` / `setItem` / `removeItem`，相容 `history.mjs` 封存隔離；具損毀 JSON 容錯自癒）。
- 版號：`v001`（畫面頁首顯示 `v001 · Beta`）。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生並驗證 `offline.html`（內嵌 CSS、`version.js`、`locales.js`、`models.js`、`app.js` 與 MIT 授權全文；僅保留 `https://peterkuo.github.io/webApps/feedback/` 白名單外連，無任何 CDN、統計或 SW 程式碼）。
- 權利紀錄見 `docs/RIGHTS.md`；MIT License 署名 `TaiOne`。

## 本次更新的通用偏好與範本同步狀態
- 開工前已完整閱讀 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`legal.md`、`languages.md`。
- 本專案由最新 `webapp-kit` `template/` 建立，保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md`。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local `webApps.html`**：已執行 `node tools/catalog.mjs --add origami-fold-guide "摺紙指南"` 與 `--refresh` 登記。
- **GitHub 公開 `webApps` 目錄**：尚未登記（**待 GH 發布員單線建倉、部署 Pages 後投遞 `directory-queue` 同步**）。

## 本機預覽、測試、建置及發布指令
```powershell
cd C:\projects\webApp\origami-fold-guide
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
從 `webapp-kit` 執行穩定度檢查：
```powershell
cd C:\projects\webApp\webapp-kit
node tools/stability-lint.mjs origami-fold-guide
node tools/stability-smoke.mjs origami-fold-guide
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 預期儲存庫：`<owner>/origami-fold-guide`（Public，**待 GH 發布員建立**）
- 分支與部署來源：`main` 根目錄（GitHub Pages）
- 預期正式網址：`https://peterkuo.github.io/origami-fold-guide/`
- 預期 GoatCounter 路徑：`/origami-fold-guide/`（`https://taione.goatcounter.com/count`）
- 預期 GitHub About（供 GH 發布員參考）：`Ad-free offline step-by-step classic origami diagrams and interactive 2D crease patterns with mountain/valley folds.`

## 如何查核線上版本與本機待發布內容
- 本機為首次提交（尚無遠端 `origin`）。待 GH 發布員推送與啟用 Pages 後，比對 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`，並查核線上 `version.js`、首頁 `v001 · Beta`、`offline.html`、`history/index.json`。

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點與 `/origami-fold-guide/` 路徑已透過 `tools/verify.mjs` 模擬測試（排除參數、本機、離線、iframe）；正式站尚未上線，故尚未收到線上瀏覽事件。
- Google Search Console 尚未設定（留待正式發布後逐案決定）。

## 已測項目與結果、實機待測項目
- `node tools/icons.mjs`：已產生原創幾何紙鶴圖示 `icons/app-{180,192,512}.png`。
- `node tools/prepare-preview.mjs`：`Preview v001`，同步重建 `offline.html`。
- `node --check`：全數 JS（`app.js`、`models.js`、`locales.js`、`site.js`、`sw.js`、`download.js`、`versions.js`）語法零錯誤。
- `node --test tools/verify.mjs`：**20 / 20 PASS**（含 18 語系、`directory-names.json`、無重複 `id`、6 款模型與展開圖座標邊界、離線單檔完整性、GoatCounter 隱私隔離、歷史版本隔離相容檢查）。
- `node tools/stability-lint.mjs origami-fold-guide`：**PASS（0 error, 0 warn）**。
- `node tools/stability-smoke.mjs origami-fold-guide`：**PASS（5 / 5 gates）**。
- 無頭 Edge CDP 端對端驗證：**PASS**（0 `console.error` / `pageerror` / 網路錯誤；桌面 `1280×800` 無水平／垂直溢位且主按鈕命中測試通過；手機 `390×844` RWD 與分段切換及觸控尺寸通過；橫向 `844×390` 無溢位；極端語系 `de` 與 `ar` RTL 桌機／手機無溢位；CP 點線檢視／跳步／翻面／縮放／圖層篩選／跳跳蛙完成存檔重載還原／說明頁備份入口通過；`file://` 直開 `offline.html` 正常互動）。
- 實機待測項目：iPhone / iPad Safari 加入主畫面名稱與圖示、頂端安全區留白、Android Chrome 安裝與離線重開、實物對摺手感驗證。

## 已知限制與下一步
1. **待 GH 發布員**：單線排隊執行 `gh repo create`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`（建議公開清單一句介紹草稿：繁中「免廣告離線摺紙圖解，內建經典作品與互動山谷線展開圖」／英文「Ad-free offline step-by-step origami guides with interactive crease patterns」）。
2. 轉正前（移除 `Beta` 標記前）：補齊其餘 16 語系完整步驟文案、依實摺回饋微調圖解角度，並執行 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T17:32:35.147Z
- **GitHub 儲存庫**：https://github.com/peterkuo/origami-fold-guide（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/origami-fold-guide/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs origami-fold-guide --sync --queue` 投遞至 `webApps` 待合批收錄。
