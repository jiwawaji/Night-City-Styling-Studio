# 簡化版換裝遊戲

這是一個不使用框架、不使用 npm、不使用外部 CDN 的純前端換裝遊戲。

目前版本只保留：

- 1 個固定人物：`assets/character/girl.png`
- 外套 2 套：`assets/outfits/jacket.png`、`assets/outfits/jacket2.png`
- 上衣 2 套：`assets/outfits/clothing.png`、`assets/outfits/clothing2.png`
- 褲子 2 套：`assets/outfits/Pants.png`、`assets/outfits/Pants2.png`
- 鞋子 2 套：`assets/outfits/shoe.png`、`assets/outfits/shoe2.png`
- 4 個背景：`assets/backgrounds/alley.webp`、`assets/backgrounds/clinic.webp`、`assets/backgrounds/club.webp`、`assets/backgrounds/rooftop.webp`

## 檔案結構

```text
.
├─ index.html
├─ style.css
├─ main.js
├─ data/
│  ├─ items.js
│  └─ scenes.js
└─ assets/
   ├─ character/
   │  └─ girl.png
   ├─ outfits/
   │  ├─ jacket.png
   │  ├─ jacket2.png
   │  ├─ clothing.png
   │  ├─ clothing2.png
   │  ├─ Pants.png
   │  ├─ Pants2.png
   │  ├─ shoe.png
   │  └─ shoe2.png
   └─ backgrounds/
      ├─ alley.webp
      ├─ clinic.webp
      ├─ club.webp
      └─ rooftop.webp
```

## 資料來源

- `data/items.js`：定義 4 個換裝分類與每類 2 個選項。
- `data/scenes.js`：定義 4 個背景場景。
- `main.js`：產生分類按鈕、服裝選項、圖層替換與重置邏輯。

## 圖層順序

角色舞台使用 `1890 / 1417` 比例，所有人物與服裝圖片都以相同規則疊放：

```css
position: absolute;
left: 0;
top: 0;
width: 100%;
height: 100%;
object-fit: contain;
```

固定圖層順序：

1. 人物 `girl.png`
2. 鞋子 `shoes`
3. 褲子 `pants`
4. 上衣 `top`
5. 外套 `jacket`

目前不針對單一服裝設定個別 `top`、`left`、`scale` 或 `transform`。

## 開啟測試

直接用瀏覽器開啟 `index.html` 即可。

也可以在專案資料夾中啟動簡單本機伺服器後開啟：

```powershell
python -m http.server 8000
```

然後在瀏覽器前往：

```text
http://localhost:8000
```
