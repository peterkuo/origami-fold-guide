# 專案交接（origami-fold-guide）

## v005 · 摺紙圖解與步驟（定案追溯）

只補定案依據與驗收索引，未變更產品。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-origami-fold-guide` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


> **狀態：`v002 · Beta` 已完成 24 款精選作品與目錄介面升級、通過全套驗證並推送 GitHub Pages**

## 目標與使用情境
- Top 100 公投榜 **#097 互動步驟摺紙指南 Origami Guide**（對標 Origami Paper / Paperama / 摺紙大全）。
- 80/20 純淨核心：免登入、零插頁廣告、無內購鎖定、100% 純前端離線可用。採「精選精品路線」，內建 **24 款經典單紙摺紙（4 大分類 × 6 款）**分步圖解與互動 2D 摺痕展開圖（標示山線／谷線／參考線），支援「全部作品」分類與難度目錄彈窗、點擊線段反查跳轉步驟、圖層篩選、翻面檢視、匯出 SVG 與一鍵 JSON 備份。
- 目標裝置：全裝置 RWD（桌面 `1280×800` 雙欄單屏並排；手機 `390×844` 分段切換「步驟圖解／摺痕展開圖」，按鈕達觸控尺寸）。

## 使用者已確認的偏好、專案例外及原因
- **題庫定位拍板（2026-12-27）**：使用者從「百款百科」與「精選精品」中拍板選擇**精選精品路線**，一次從 6 款擴充至 **24 款（動物／花卉裝飾／生活實用／交通玩具各 6 款）**並新增「全部作品」分類＋難度目錄彈窗。
- 類別：**(C) 可泛化全球工具**（不加 `data-region` 標記）。
- 試作發表標記：**`v002 · Beta`**（全 24 款具備繁中 `zh-TW`＋英文 `en` 完整步驟內文、全 18 語系 UI 外殼／作品名與公開目錄名稱；其餘 16 語系步驟內文待轉正前補齊並跑 Persona QA）。
- 分享按鈕（R053）：因具 `?model=&step=&lang=` 深連結參數分享動機，置於主頁頁首右側。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：主頁面語意結構、頂部 `.model-bar`（固定左側 `#catalogBtn`＋橫向快選）、安全區留白、`<!-- web:head -->` / `<!-- web:install -->` 區塊、`？` 說明對話框與 `#catalogDialog` 作品目錄彈窗（置於說明對話框之後以維持 `document.querySelector('dialog')` 指向說明窗）。
- `style.css`：低彩度和紙視覺風格（藍染、朱紅、抹茶、牛皮、灰青 5 色紙張）、目錄卡片網格（手機 2 欄）、邏輯屬性支援 RTL、無 `@import` / `url(`。
- `models.js`：24 款經典單紙模型（動物 6：紙鶴、跳跳蛙、蝴蝶、小狐狸、企鵝、鯨魚；花卉裝飾 6：愛心、鬱金香、傳統百合、四角星、皇冠、領結；生活實用 6：武士頭盔、實用方盒、紙杯、迷你信封、角書籤、筷架；交通玩具 6：小紙船、滑翔紙飛機、東南西北、帆船、氣球、風車）之 SVG 步驟圖與展開圖幾何座標。
- `app.js`：零依賴狀態控制、安全 DOM SVG 渲染、`#catalogDialog` 分類與難度篩選、互動展開圖（同步／篩選／翻面／縮放／點選跳轉／匯出 SVG）、自動播放、鍵盤快捷鍵與 JSON 備份匯入匯出。
- `locales.js`：完整 18 語系 UI 外殼（含目錄分類與難度字串）＋完整 `en` / `zh-TW` 24 款步驟與說明翻譯。
- `site.js`：SW 雙快取模式隔離（瀏覽器自動查版 vs 主畫面手動更新）與 GoatCounter `/origami-fold-guide/` 統計（排除所有 URL 參數、本機與離線）。
- `sw.js`、`download.js`、`versions.js`、`history/index.json`：標準範本離線與歷史架構，`sw.js` 已納入 `./models.js`。
- `tools/icons.mjs`：純 Node.js `zlib` 繪製原創幾何紙鶴圖示（180 / 192 / 512 px PNG）。
- `tools/directory-names.json`：已填妥全 18 語系在地名稱。
- 本機儲存鍵：`origami-fold-guide.language`、`origami-fold-guide.state`（僅使用 `getItem` / `setItem` / `removeItem`，相容 `history.mjs` 封存隔離；具損毀 JSON 容錯自癒）。
- 版號：`v002`（畫面頁首顯示 `v002 · Beta`）。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生並驗證 `offline.html`（內嵌 CSS、`version.js`、`locales.js`、`models.js`、`app.js` 與 MIT 授權全文；僅保留 `https://peterkuo.github.io/webApps/feedback/` 白名單外連，無任何 CDN、統計或 SW 程式碼）。
- 權利紀錄見 `docs/RIGHTS.md`；MIT License 署名 `TaiOne`。

## 本次更新的通用偏好與範本同步狀態
- 開工前已完整閱讀 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`legal.md`、`languages.md`。
- 本專案由最新 `webapp-kit` `template/` 建立，保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md`。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local `webApps.html`**：已登記並隨 `v002` 重新整理。
- **GitHub 公開 `webApps` 目錄**：已於 `v001` 首發與 `v002` 更新後透過 `publish-app.mjs origami-fold-guide --sync --queue` 投遞 `directory-queue` 同步。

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
- 儲存庫：`https://github.com/peterkuo/origami-fold-guide`（Public）
- 分支與部署來源：`main` 根目錄（GitHub Pages）
- 正式網址：`https://peterkuo.github.io/origami-fold-guide/`
- GoatCounter 路徑：`/origami-fold-guide/`（`https://taione.goatcounter.com/count`）

## 如何查核線上版本與本機待發布內容
- 比對 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`，並查核線上 `version.js`、首頁 `v002 · Beta`、`offline.html` 與 `history/index.json`。

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點與 `/origami-fold-guide/` 路徑已透過 `tools/verify.mjs` 模擬測試（排除參數、本機、離線、iframe）。
- Google Search Console 尚未設定（留待正式發布後逐案決定）。

## 已測項目與結果、實機待測項目
- `node tools/prepare-preview.mjs`：`Preview v002`，同步重建 `offline.html`。
- `node --check`：全數 JS（`version.js`、`locales.js`、`models.js`、`app.js`、`site.js`、`sw.js`、`download.js`、`versions.js`）語法零錯誤。
- `node --test tools/verify.mjs`：**20 / 20 PASS**（驗證 24 款模型、4 分類各 6 款平衡、18 語系作品名與 UI、展開圖座標與步驟對應、離線單檔完整性、GoatCounter 隱私隔離、歷史版本隔離相容）。
- `node tools/stability-lint.mjs origami-fold-guide`：**PASS（0 error, 0 warn）**。
- `node tools/stability-smoke.mjs origami-fold-guide`：**PASS（5 / 5 gates）**。
- 無頭 Edge CDP 端對端驗證：**PASS**（0 `console.error` / `pageerror`；桌面 `1280×800` 無溢位、`v002 · Beta`、目錄彈窗 24 張卡／分類篩選 6 張／選取實用方盒關閉彈窗／點線跳步通過；手機 `390×844` 在 `zh-TW`、`de`、`ar` RTL 皆無溢位且按鈕達 44px；`file://` 直開 `offline.html` 正常顯示 24 款）。
- 實機待測項目：iPhone / iPad Safari 加入主畫面名稱與圖示、頂端安全區留白、Android Chrome 安裝與離線重開、24 款實物對摺手感驗證。

## 已知限制與下一步
1. 轉正前（移除 `Beta` 標記前）：補齊其餘 16 語系完整步驟文案、依實摺回饋微調圖解角度，並執行 5 角色黑盒假人驗貨（Persona QA）。
2. `webapp-kit` 顯示 `tools/history.mjs` 與 `docs/WEBAPP-RULES.md` 有範本更新，可於下次維護時視需要同步。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T17:32:35.147Z
- **GitHub 儲存庫**：https://github.com/peterkuo/origami-fold-guide（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/origami-fold-guide/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs origami-fold-guide --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v003): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v004 回歸檢查

取消分享後停止，不寫入剪貼簿。驗證成功、取消、拒絕和不支援分支。網頁與離線版都須可操作。

## v005 回歸檢查

窄螢幕上作品列表獨立成列，驗證較寬字型的英文作品名稱可完整捲入畫面。網頁與離線版都須可操作。
