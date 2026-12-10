---
name: translate
description: >-
  把 Alice 部落格的中文文章（content/posts/<編號>_*.zh-tw.md）翻譯成英文版
  （同檔名的 .en.md）。口吻口語、日常；成語與中文特有說法用 Eugene Nida 的
  dynamic equivalence，找英文的道地說法而不直譯；複製並調整 front matter，
  文末加上 NB 註記。當使用者輸入「/translate 85」、「翻譯第 85 篇」、
  「把 85 翻成英文」或類似要求時使用。
---

# 翻譯中文文章成英文

使用方式：`/translate <編號>`，例如 `/translate 85` 代表翻譯第 85 篇。

## 1. 找到檔案

- 中文原文：`content/posts/<編號>_*.zh-tw.md`。用 glob 找，**編號要完全吻合**（`8_` 不能吃到 `85_`）。
- 英文檔：同一個檔名，把 `.zh-tw.md` 換成 `.en.md`。
- 找不到中文檔，或找到不只一個 → 停下來告訴使用者。
- 沒給編號 → 問使用者要翻哪一篇。
- 英文檔**已經存在** → 不要覆蓋，先問使用者要覆蓋、還是只改某些段落。

## 2. Front matter

照著中文檔的 front matter 複製，然後只改下面這些：

| 欄位 | 怎麼處理 |
|---|---|
| `date` | **今天**（執行翻譯的這一天、當下時間，用本機日期與時區），格式跟中文檔一樣，例如 `'2026-12-02T15:30:00-06:00'`。用 `date +%Y-%m-%dT%H:%M:%S%z` 取得後，把時區 `-0600` 改成 `-06:00` |
| `draft` | 一律 `true`，**不可以設成 `false`** |
| `title` | 翻成英文。可以比中文更像英文標題，不必逐字對應 |
| `summary` | 中文有 summary → 翻成英文，一句話、口語。中文的 summary 是空的（`''`）→ 英文也留空 `''`，**不要自己寫** |
| `slug` | **跟中文一樣，不要改**（中英文版靠它對應） |
| `categories` | 依下表對照 |
| 其他（`cover`、`cover_on_post`、`author_twitter_handle`、`og_type`、`[lightbox]` 等） | 原樣保留 |

分類對照（以現有英文文章為準）：

| 中文 | 英文 |
|---|---|
| 隨想雜談 | Thoughts and Talks |
| 閱讀 · 反思 | Reading & Reflection |
| 觀影 · 絮語 | Films and Series |
| 音樂 | Music |
| 詩詞 | Poetry |
| 小說 | Fiction |
| 食譜 | Recipe |
| 遊記 | Travel |
| 資源 | Resources |
| 我做的小工具 | 還沒有英文對照，**問使用者** |

遇到表上沒有的分類，也是問使用者，並把答案補進這張表。

## 3. 翻譯原則

**口吻**：像作者本人用英文寫部落格——口語、日常、第一人稱，句子可以短，可以用縮寫（I'm、it's、didn't）。不要寫成教科書或新聞稿的腔調，也不要比原文更花俏。

**Dynamic equivalence（Eugene Nida）**：翻的是「英文讀者讀起來的感受」，不是字面。

- 成語、俗語、中文特有的說法 → 找英文裡意思和語氣都相近的道地說法。例如：
  - 對牛彈琴 → like talking to a brick wall（注意別誤用 preaching to the choir，意思相反）
  - 半途而廢 → give up halfway / throw in the towel
  - 一石二鳥 → kill two birds with one stone
  - 塞翁失馬，焉知非福 → a blessing in disguise
  - 吃飽撐著 → have too much time on your hands
  - 加油 → 看情境：you've got this / hang in there / good luck
- 找不到對應的英文說法 → 用自然的英文把意思講出來，**不要硬造直譯**（不要出現 "add oil"、"eat bitter" 這種）。
- 文化背景英文讀者看不懂、但對文意重要的（節日、地名、食物、台灣特有的東西）→ 保留原名，用幾個字順手解釋，例如 *zongzi* (sticky rice dumplings)。不要加註腳。
- 中文常見的重複、鋪陳、四字排比，英文讀起來會囉嗦時可以合併或精簡；但**不要增刪觀點、例子或資訊**。
- 段落結構大致跟原文一樣，方便使用者對照校稿。

**書名、作品名**：
- 有官方英文名 → 用英文名（斜體），第一次出現時在後面括號附中文名，例如 *Trust*（《為信任立界線》in its Chinese edition）。
- 沒有英文版 → 自己翻一個英文名（斜體），括號附中文原名。

**引文**：原文本來就是英文的引文，照原文保留，不要重翻。中文引文翻成英文。

**提到自己以前的文章**（連到 `alicehsu.blog/zh-tw/posts/...` 或 `/zh-tw/posts/...` 的連結）：
- 一律換成**現有的英文版**：網址用英文版的、標題用英文版 front matter 的 `title`，**不要自己翻新標題、不要自己拼網址**。
- 找法：在專案根目錄跑 `hugo list all`，用中文連結的網址（`permalink` 欄）找到中文檔路徑，再找同編號的 `.en.md` 那一列，取它的 `permalink` 和 `title`。英文版網址的年月是英文版自己的發表日，常跟中文版不同，所以一定要查，不能從中文網址改。
- 連結**一律寫成站內相對路徑**，不要用完整網址：`hugo list all` 的 `permalink` 是完整網址（`https://alicehsu.blog/posts/...`），寫進文章前要把 `https://alicehsu.blog` 去掉，只留 `/` 開頭的部分，例如 `/posts/2026/11/after-a-year-blogging/`。中文原文就算用的是完整網址，英文版也改成相對路徑。
- 原文用〈〉、《》或引號框住文章名的，英文用引號 “...”。
- 英文版還不存在，或存在但 `draft = true` → 保留中文版連結，但同樣寫成相對路徑（例如 `/zh-tw/posts/2026/05/after-half-year-blogging/`），標題自己翻，**在回報裡列出來**提醒使用者。

**不要動的東西**：
- 連結網址（上面「提到自己以前的文章」的例外除外）、圖片路徑、HTML 標籤、Hugo shortcode、Markdown 結構（標題層級、清單、引用區塊）
- 連結文字和 `alt` 文字要翻成英文，`src`、`href` 不動（同上例外）
- 程式碼區塊內容

## 4. 文末 NB 註記

文章最後空一行，加上註記（整句斜體）。

- 中文發表日 = 中文檔 front matter 的 `date` 的日期部分（照字面取，不換時區）。
- 英文發表日 = **今天**，也就是英文檔 front matter `date` 的日期部分。
- 日期格式 `mm/dd/yy`，月、日都補零，例如 `10/28/26`。

兩個日期**不同天**：

```
*NB: This article was first published in Chinese on mm/dd/yy. It was later translated with assistance from AI tools, edited by me, and published in English on mm/dd/yy.*
```

兩個日期**同一天**：

```
*NB: This article was first published in Chinese. It was later translated with assistance from AI tools, edited by me, and published in English.*
```

如果中文原文最後有「圖片來源」之類的行，NB 放在它後面（例如 `Image source: ...` 之後）。

## 5. 寫檔與回報

1. 把英文版寫進 `.en.md`。
2. 跟使用者回報：
   - 檔案路徑
   - 標題、summary 的譯法（summary 留空的話就說留空）
   - **用了 dynamic equivalence 的地方**：列出「中文原句 → 英文譯法」，每項一行，讓使用者快速檢查有沒有失真
   - 有疑慮或拿不準的地方（多義詞、不確定的文化指涉、自己翻的書名）
   - 換成英文版的站內連結；以及沒有英文版（或英文版還是草稿）、只好保留中文連結的文章
3. 提醒：英文檔是 `draft = true`（不可以改成 `false`）。

**不要 commit 或 push。**
