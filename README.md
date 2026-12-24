<div align="center">
  <h1>🚀 SkyFlow | AI to AE 自動化工作流工具組</h1>
  <p>
    <strong>繁體中文</strong> | <a href="./README.en.md">English</a>
  </p>
# 專為 **Adobe Illustrator ➔ After Effects** 動態設計（Motion Design）打造的一站式自動化腳本工具組（`.jsx`）。  
從「一團亂的向量原始稿」到「完美分層、命名清晰、零重名進 AE 開動」，將原本繁瑣耗時的 30 分鐘前置拆件作業縮短至 **3 分鐘內完成**！

## 🎬 Demo 演示
![SkyFlow Demo](assets/skyflow-demo.gif)

</div>

---

## 🛠️ 工具組一覽（建議使用順序）

### 1️⃣ [SkyFlow | 圖層小精靈 (`SkyFlow_LayerPixie.jsx`)](./SkyFlow_LayerPixie.jsx)
> **解決痛點**：內建「釋放到圖層」順序亂跳、誤拆參考線、進 AE 轉形狀圖層結構雜亂。

* **100% 鎖定原始前後順序（Z-Order）**：直接模擬圖層面板由上到下的真實視覺順序拆分，完美保留前景與背景遮擋關係（支援巢狀群組與子圖層 Sublayers）。
* **AE 形狀圖層最佳化**：未轉外框的文字自動轉外框並抓取內容命名，獨立路徑自動打包為乾淨群組，進 AE 執行 Create Shapes from Vector Layer 結構超整齊。
* **智能防呆過濾**：自動排除參考線（Guides）、鎖定與隱藏物件，不怕誤拆輔助線與鎖定背景。
* **一鍵 AE 中心點 & 方位標記**：快速設定上、下、左、右、正中央錨點，並自動於尾端標記 `_TL`、`_C`、`_BR` 九宮格方位。

---

### 2️⃣ [SkyFlow | 改名小夥伴 (`SkyFlow_LayerRenamer.jsx`)](./SkyFlow_LayerRenamer.jsx)
> **解決痛點**：拆完幾十個 Layer_1 ~ Layer_50 盲猜改名、漏選補編號重算、手打重複名稱與重名進 AE 覆蓋錯亂。

* **即時圖層縮圖預覽**：自動為每個圖層生成正方形縮圖，支援 **極小 (20px) / 標準 (32px) / 大圖 (48px)** 即時切換，視窗四邊還可自由拖曳拉大一次看超多層。
* **智能自動接續流水號**：批次命名時自動偵測全文件相同前綴的最大編號；漏選補改名時自動從下一號無縫接續（例如編完 01~03 自動從 04 開始）。
* **雙擊免手打吸取名稱**：雙擊清單任一圖層（或點擊 `📋 帶入選取名`），自動去除舊編號與方位標記並帶入前綴欄位，修改重名完全不用重打字。
* **進 AE 前重名防呆把關**：內建「檢查重名」與「關閉前自動檢查」，發現重複名稱自動反白定位，並支援一鍵補上 _dup1, _dup2 區分。

---

## ⚡ 標準工作流（Workflow）

```text
[1. 整理原始稿] ──▶ 將要一起連動的零件群組（遮色片自動保護）
       │
       ▼
[2. 圖層小精靈] ──▶ 一鍵轉外框 ＋ 設定 AE 中心點 ＋ 依真實前後順序拆分獨立圖層
       │
       ▼
[3. 改名小夥伴] ──▶ 看縮圖批量命名（自動接號）＋ 關閉前自動檢查重複圖層名稱
       │
       ▼
[4. 匯入 AE]    ──▶ 選擇 Composition - Retain Layer Sizes，零失誤直接開始做動畫！
```

---

## 📥 安裝與快速啟動

1. 點擊右上角 **`Code` ➔ `Download ZIP`** 下載整包工具組（或單獨下載 .jsx 檔案）。
2. **推薦安裝路徑（一勞永逸）**：  
   將兩個 .jsx 檔案放入 Adobe Illustrator 安裝目錄的指令碼資料夾中：
   * **Windows**(參考路徑)：`C:\Program Files\Adobe\Adobe Illustrator [年份]\Presets\zh_TW\指令碼\`
   * **macOS**(參考路徑)：`/Applications/Adobe Illustrator [年份]/Presets.localized/zh_TW/指令碼/`
3. 重新啟動 Illustrator 後，即可直接從上方選單 **檔案 (File) ➔ 指令碼 (Scripts)** 一鍵呼叫！

---

## 📌 系統需求與相容性

* **支援軟體**：Adobe Illustrator CC 2020 ～ 2026（Windows / macOS 皆相容）
* **搭配軟體**：Adobe After Effects（建議匯入時選擇 `Retain Layer Sizes`）

---

## ☕ 支持作者

如果你覺得 **SKYFLOW** 幫你省下了不少時間，歡迎透過下方傳送門請我喝杯咖啡，支持工具持續更新！

* **贊助與個人傳送門**：https://portaly.cc/SkyDailyGame/support

---

<div align="center">

**DESIGNED BY SKYDAILYGAME**

</div>
