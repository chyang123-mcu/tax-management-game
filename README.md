# 稅務管理大亨 | Tax Management Simulator

銘傳大學會計系稅務專業課程的繁體中文企業財務長決策遊戲。適用民國115年度（2026）教學案例；法規查核日 2026-12-24。無需安裝、登入、API 金鑰或後端服務。

## 起步
- 將本專案完整解壓縮，開啟 `index.html` 即可遊玩。有些瀏覽器限制 file:// 的 localStorage，建議使用 HTTP。
- 如有 Python 3，可在專案目錄執行 `python -m http.server 8000`，以瀏覽器開啟 http://localhost:8000 。
- 遊戲流程：開始 → 閱讀案例 → 選擇方案 → 確認 → 檢視結算、隨機事件、解析 → 下一關 → 結果與 CSV。
- 瀏覽器儲存已結算進度，未提交選項不保存；CSV 可匯出當前或全部已完成關卡。重新開始需確認。
- 無學生個資欄位、無分析追蹤、無聯網傳輸；學生提交 CSV 需自行透過課程平台。

## 八關
1. 企業組織與租稅（所得歸屬和治理）
2. 營業稅管理（銷項、進項、現金）
3. 營利事業所得稅（帳稅調整）
4. 租稅規劃（平均法與年數合計法）
5. 研發投資抵減（15%與30%上限）
6. 國際租稅（常規交易）
7. 查核及內控（憑證補救）
8. 綜合經營（企業價值與風險）

## GitHub Pages
建立 GitHub repository `tax-management-game`，上傳本目錄內所有檔案（不要外包一層資料夾），預設分支 `main`。在 Settings → Pages → Build and deployment 選擇 Deploy from a branch，選 main 和 /(root)，儲存設定。成功後以 Pages 所示網址遊玩。須確認有發布權限及可見性；私人 repository 是否支援 Pages 及實際發布可見性依帳號方案。不要上傳學生 CSV 成績。

如已安裝並授權 GitHub CLI，且確定可公開：
```sh
git init -b main
git add .
git commit -m "Initial teaching game"
gh auth login
gh repo create tax-management-game --public --source=. --remote=origin --push
```
若已存在 Git repository 與提交，省略前三行。若同名 repository 已存在，先確認現有內容，不要強制覆蓋。

## 結構和測試
- index.html：遊戲版面、法規參考
- css/style.css：響應式介面
- js/engine.js：公式、評分、事件、CSV
- js/cases.js：八案例與三選項的資料集合
- js/app.js：遊戲流程、儲存、畫面
- TEACHER_GUIDE.md：課堂操作、評分解析與稅法限制
- tests/engine.test.js：Node 內建測試（無額外依賴）
- tests/flow.test.js：模擬 DOM 的八關流程、保存、匯出與重置
- tests/browser.test.py：需 Python Playwright 與 Chromium（可用 CHROMIUM_PATH 設定執行檔）

```sh
node --test tests/*.test.js
python tests/browser.test.py
```

注意：本專案不授權任意第三方使用學校標識；虛擬企業與數字為原創教學情境。不是正式申報、報價、審核或法律意見工具；教師在每學年開課前應重新核對法令。
