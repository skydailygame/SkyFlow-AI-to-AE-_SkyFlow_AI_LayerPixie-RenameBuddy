<div align="center">
  <h1>🚀 SkyFlow | AI to AE Automation Toolkit</h1>
  <p>
    <a href="./README.md">繁體中文</a> | <strong>English</strong>
  </p>
  An all-in-one automation script suite (`.jsx`) built specifically for **Adobe Illustrator ➔ After Effects** Motion Design workflows.  
Turn messy vector artwork into cleanly separated, properly named, duplicate-free layers ready for AE animation—cutting a tedious 30-minute prep process down to **under 3 minutes**!

</div>


---

## 🛠️ Included Tools (Recommended Workflow Order)

### 1️⃣ [SkyFlow | Layer Pixie (`SkyFlow_LayerPixie.jsx`)](./SkyFlow_LayerPixie.jsx)
> **Pain Points Solved:** Illustrator's built-in "Release to Layers" scrambles layer stacking order, accidentally splits guides, and creates messy structures when converted to Shape Layers in AE.

* **100% True Z-Order Preservation:** Directly mirrors the top-to-bottom visual hierarchy of your Layers panel, preserving exact foreground/background occlusion (supports nested groups and sublayers).
* **AE Shape Layer Optimization:** Automatically converts live text to outlines (naming layers after the text content) and wraps standalone paths into clean groups for tidy results when running *Create Shapes from Vector Layer* in AE.
* **Smart Fail-Safe Filtering:** Automatically ignores Guides, locked items, and hidden objects so you never accidentally split reference lines or locked backgrounds.
* **One-Click AE Anchor Points & Position Tags:** Quickly set anchor points to Top, Bottom, Left, Right, or Center, and automatically append 9-grid position suffixes (`_TL`, `_C`, `_BR`, etc.) to layer names.

---

### 2️⃣ [SkyFlow | Layer Renamer (`SkyFlow_LayerRenamer.jsx`)](./SkyFlow_LayerRenamer.jsx)
> **Pain Points Solved:** Blindly guessing names for dozens of `Layer_1 ~ Layer_50`, recalculating numbering when missed layers are added later, and accidentally overwriting layers in AE due to duplicate names.

* **Live Layer Thumbnail Preview:** Automatically generates square thumbnails for every layer with instant switching between **Tiny (20px) / Standard (32px) / Large (48px)** views, plus a freely resizable window to inspect dozens of layers at once.
* **Smart Auto-Increment Numbering:** Automatically detects the highest existing number for the same prefix across the entire document. Missed a layer? New batches seamlessly continue from the next available number (e.g., after `01~03`, it automatically starts at `04`).
* **Double-Click Name Picker:** Double-click any layer in the list (or click `📋 Pick Selected Name`) to strip old numbers and position tags and load the base prefix—no retyping needed when fixing names.
* **Pre-AE Duplicate Name Guard:** Built-in "Check Duplicates" and "Auto-Check Before Closing" highlight conflicting layer names and offer a one-click fix to append `_dup1`, `_dup2`, etc.

---

## ⚡ Standard Workflow

```text
[1. Prep Artwork]  ──▶ Group parts that move together (Clipping masks are auto-protected)
       │
       ▼
[2. Layer Pixie]   ──▶ Outline text + Set AE anchor points + Split into true Z-order layers
       │
       ▼
[3. Layer Renamer] ──▶ Batch rename with thumbnails (auto-numbering) + Auto-check duplicates
       │
       ▼
[4. Import to AE]  ──▶ Import as "Composition - Retain Layer Sizes" and animate immediately!
```

---

## 📥 Installation & Quick Start

1. Click **`Code` ➔ `Download ZIP`** at the top right to download the entire toolkit (or download individual `.jsx` files).
2. **Recommended Installation Path (Permanent Setup):**  
   Move both `.jsx` files into your Adobe Illustrator Scripts folder:
   * **Windows** *(Reference Path)*: `C:\Program Files\Adobe\Adobe Illustrator [Year]\Presets\en_US\Scripts\`
   * **macOS** *(Reference Path)*: `/Applications/Adobe Illustrator [Year]/Presets.localized/en_US/Scripts/`
3. Restart Illustrator and launch the tools anytime from **File ➔ Scripts**!

---

## 📌 System Requirements & Compatibility

* **Supported Software:** Adobe Illustrator CC 2020 – 2026 (Windows & macOS compatible)
* **Companion Software:** Adobe After Effects (Recommended import setting: `Retain Layer Sizes`)

---

## ☕ Support the Creator

If **SkyFlow** saved you time on your motion design workflow, consider buying me a coffee to support ongoing updates and new tools!

* **Creator Portal & Tip Jar:** [portaly.cc/SkyDailyGame](https://portaly.cc)

---

<div align="center">

**DESIGNED BY SKYDAILYGAME**

</div>
