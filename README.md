# 訊號消失的三十二天

![主視覺](docs/img/og.png)

一個約 8 分鐘的斷網故事遊戲，加上看得懂的台灣海纜科普。適合 12 歲以上，手機和電腦都能玩。

知識內容整理自開放文化基金會（OCF）的[網路韌性專案](https://resilience.ocf.tw/)，並以數位發展部、Access Now、Freedom House 等來源補充。這是獨立製作的公益作品，不是 OCF 的官方網站。

畫面只有一條規則：**顏色數就是剩下的頻寬**。網路正常時 16 色，連不到國外剩 4 色，島內斷訊只剩黑白。首頁的開關可以直接試。設計過程見[風格研究](research/style.md)。

## 內容

| 頁面 | 說明 |
|---|---|
| `docs/index.html` | 海纜知識、OCF 研究總整理、遊戲入口 |
| `docs/play.html` | 故事遊戲：六個章節、七個小遊戲、四種結局，可分享結局圖卡 |
| `docs/card.html` | 家人的斷網約定卡，可存成圖片或列印 |
| `docs/sources.html` | 19 項出處、數字不一致時的取捨、虛構與真實的界線、授權 |
| `research/README.md` | 研究整理筆記 |
| `research/style.md` | 109 款遊戲的風格研究與本作的設計規則 |
| `tools/music/` | 配樂程式、情緒設計、取樣來源與量測結果 |

## 執行

純靜態網站，不需要建置：

```bash
cd docs && python3 -m http.server 8000
```

部署到 GitHub Pages：Settings → Pages → Deploy from a branch → `main`、`/docs`。

改了頁面文字後，需要重新產生字型子集：`python tools/build_font.py <Cubic_11.ttf>`。改了任何檔案後，請把 `docs/sw.js` 的版本號加一。

## 設計原則

- **不依賴外部資源**：不載入其他網站的任何東西，載入過一次後，沒有網路也能玩。
- **不蒐集資料**：沒有 cookie 或追蹤，進度與約定卡只存在使用者的裝置。
- **事實與虛構分開**：標示「這是真的」的卡片和有編號的句子都有出處。
- **不急著歸咎**：依據統計呈現斷纜原因，也談謠言如何產生。

## 授權

程式碼為 MIT。引用的研究、字型（俐方體11號，SIL OFL 1.1）與音樂取樣的授權，見[出處頁](docs/sources.html)與[配樂說明](tools/music/README.md)。
