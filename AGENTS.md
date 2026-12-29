# Origami Guide (`origami-fold-guide`) 專案規則

此為獨立的 GitHub Pages 靜態 Web App（Top 100 公投榜 #097｜攝影設計與繪畫工藝），資料夾、儲存庫與 Pages 路徑一律為 `origami-fold-guide`。先讀全域指示指定的共用庫（`../webapp-kit/AGENTS.md` 及其共用章節）；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案使用繁體中文（台灣）維護內部與交接文件，公開頁面原文與 README 使用英文。

- 每次施工先依共用開工流程檢查規範更新，再按順序讀 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 與 Git 工作區。
- 嚴守 `docs/TASTE.md` 創作者美學與品味憲法：極簡和紙美學、零廣告、零 emoji 充當主圖示、純 SVG 幾何摺紙步驟圖與 2D 展開圖、數字 `tabular-nums` 不抖動、頂部 `v001 · Beta` 與純文字不可點擊 `by TaiOne`。
- 發布前執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，跑 `node --test tools/verify.mjs` 與無頭瀏覽器煙霧驗證，確認桌面 `1280×800` 與手機 `390×844` 無水平溢位、0 `console.error`/`pageerror`。
- **新 App 首發 GH 單線解耦**：本專案首發階段於本機完成驗收與 `main` 首次提交、登記 Local `catalog.mjs` 並釋放鎖，統一由常駐窗口「GH 發布員」單線排隊建倉、啟用 Pages 與投遞 `directory-queue`；勿於開發對話自行執行 `gh repo create`。

## 本專案特有規格

- **80/20 純淨核心**：免登入、零廣告、離線單檔完整可用。開箱預設載入「紙鶴 Paper Crane」並同時提供 6 款經典模型（紙鶴、小紙船、武士頭盔、滑翔紙飛機、東南西北、跳跳蛙）。
- **互動 2D 摺痕展開圖（CP）**：標準吉澤–蘭德列特（Yoshizawa–Randlett）標記（藍虛線谷線 V、紅點劃線山線 M、灰細線既有摺痕 C），與目前步驟即時同步高亮、支援點擊線段反查並跳轉步驟、圖層篩選、縮放、正反翻面（翻面時山谷線自動互換）與匯出純向量 SVG。
- **語系與 Beta 政策**：`v001 · Beta` 採繁中（`zh-TW`）與英文（`en`）完整雙語步驟內容，並保留全 18 語系 UI 外殼與 `tools/directory-names.json` 18 語系名稱；轉正前再補齊其餘 16 語系完整步驟內文並執行 Persona QA。
- **地區分類**：**(C) 可泛化全球工具**（無硬地區法規限制，不加 `data-region` 標記）。
- **本機儲存鍵**：`origami-fold-guide.language`、`origami-fold-guide.state`（嚴格僅用 `getItem` / `setItem` / `removeItem` 以相容 `tools/history.mjs` 歷史封存隔離）。
- **統計端點**：僅在 `https://peterkuo.github.io/origami-fold-guide/` 連線可見時對 `https://taione.goatcounter.com/count` 送出固定路徑 `/origami-fold-guide/`，排除任何查詢參數（包含 `?model=&step=&lang=`）、本機預覽與離線 HTML。


維護「摺紙圖解與步驟」前、送驗與交付前，先讀 [知識庫第一層](docs/KNOWLEDGE.md) 的 `keep-origami-fold-guide` 及原決議。依 [驗收索引](tools/test-profile.json) 與前版獨立封存比對。缺件、衝突或改變真人取捨時，暫停相關自動改寫及放行，保留原始證據。 執行 `node --test tests/constitution.test.mjs`。指紋異動須核對前一份獨立封存與取代授權，不得為使測試通過而重建。
