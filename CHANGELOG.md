# 更新紀錄

本檔案記錄「衛教多語通 · MediBridge Lingua」的所有修改，最新的放在最上面。

分類說明：
- **新增**：新功能
- **修改**：既有功能的調整
- **修正**：錯誤修正
- **移除**：刪掉的功能或檔案

## 2026-12-14

### 移除
- 刪除 `bun.lock`，專案統一改用 npm，只保留 `package-lock.json`，避免兩份鎖定檔內容不一致。

### 修改
- 文字生成的主模型改為 `gemini-3.1-flash-lite`，原本的 `gemini-4-hydrogen` 改當備用模型。
  免費方案的金鑰無法使用 `gemini-4-hydrogen`，每次都要重試約 90 秒才切到備用模型；調整後產生一份衛教包約 4 秒。
- 模型名稱可以在 `.env` 用 `GEMINI_TEXT_MODEL`、`GEMINI_FALLBACK_MODEL` 另外指定，不用改程式。
- 主模型失敗時，終端機會顯示錯誤碼（例如 503、429），方便查原因。

### 修正
- 修正 `npm install` 失敗的問題：`esbuild` 版本從 `^0.25.0` 改為 `^0.28.0`，以符合 Vite 8 的需求。
- 新增 `package-lock.json`。

### 新增
- 新增 `CHANGELOG.md`（本檔案）記錄每次修改，並新增 `CLAUDE.md` 專案規則，要求每次修改都同步更新本檔案。
- 建立專案：從 Google AI Studio 匯出「衛教多語通」初始版本。
