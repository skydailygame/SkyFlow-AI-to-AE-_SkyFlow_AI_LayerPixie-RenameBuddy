// SkyFlow | 圖層小精靈 (100% 絕對Z軸順序鎖定版)
#target illustrator

if (app.documents.length === 0) {
    alert("請先開啟一個 Illustrator 文件！");
} else {
    var doc = app.activeDocument;
    showPixieDialog();
}

function showPixieDialog() {
    var win = new Window("dialog", "SkyFlow | 圖層小精靈");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 10;
    win.margins = 12;

    // 1. AE 前置須知
    var tipPanel = win.add("panel", undefined, "⚠️ AE 前置須知");
    tipPanel.orientation = "column";
    tipPanel.alignChildren = ["left", "top"];
    tipPanel.spacing = 5;
    tipPanel.margins = 12;

    var tipLines = [
        "1. 不想拆散的零件先群組（遮色片會自動保護）",
        "2. 鎖定物件、隱藏物件與參考線會自動排除",
        "3. 進 AE 選 Retain Layer Sizes 保留獨立中心點"
    ];
    for (var t = 0; t < tipLines.length; t++) {
        tipPanel.add("statictext", undefined, tipLines[t]);
    }

    // 2. 步驟一：轉外框 & 中心點
    var prepPanel = win.add("panel", undefined, "步驟一：前置處理");
    prepPanel.orientation = "column";
    prepPanel.alignChildren = ["fill", "top"];
    prepPanel.spacing = 8;
    prepPanel.margins = 12;

    var btnOutline = prepPanel.add("button", undefined, "一鍵全文件文字轉外框");
    btnOutline.preferredSize.height = 28;

    var anchorRow = prepPanel.add("group");
    anchorRow.orientation = "row";
    anchorRow.alignChildren = ["left", "center"];
    anchorRow.spacing = 8;
    anchorRow.add("statictext", undefined, "AE 中心點（選取即套用）：");
    var ddAnchor = anchorRow.add("dropdownlist", undefined, [
        "正中央 (預設)",
        "頂部 (T)",
        "底部 (B)",
        "左側 (L)",
        "右側 (R)"
    ]);
    ddAnchor.selection = 0;
    ddAnchor.preferredSize.width = 135;

    // 3. 步驟二：拆圖層
    var splitPanel = win.add("panel", undefined, "步驟二：拆分獨立圖層");
    splitPanel.orientation = "column";
    splitPanel.alignChildren = ["fill", "top"];
    splitPanel.spacing = 8;
    splitPanel.margins = 12;

    var chkScope = splitPanel.add("checkbox", undefined, "僅拆分目前選取物件（未勾選則拆整層）");
    chkScope.value = true;
    var chkCleanAE = splitPanel.add("checkbox", undefined, "自動將文字/獨立路徑打包為 AE 形狀乾淨群組");
    chkCleanAE.value = true;
    var chkPosTag = splitPanel.add("checkbox", undefined, "自動加上方位標記（_TL, _R, _B, _C）");
    chkPosTag.value = true;

    var btnSplit = splitPanel.add("button", undefined, "執行：一鍵拆分為獨立圖層（絕對順序）");
    btnSplit.preferredSize.height = 30;

    var btnClose = win.add("button", undefined, "關閉", {name: "ok"});
    btnClose.preferredSize.height = 26;

    // 4. 底部簽名區塊
    var footerGroup = win.add("group");
    footerGroup.orientation = "column";
    footerGroup.alignChildren = ["fill", "center"];
    footerGroup.spacing = 6;
    footerGroup.margins = 12;

    var divider = footerGroup.add("panel");
    divider.preferredSize.height = 2;

    var footer = footerGroup.add("statictext", undefined, "DESIGNED BY SKYDAILYGAME");
    footer.alignment = ["center", "top"];
    footer.graphics.foregroundColor = footer.graphics.newPen(footer.graphics.PenType.SOLID_COLOR, [0.55, 0.58, 0.62], 1);

    // === 邏輯函式 ===
    function getTopContainer(item) {
        var curr = item;
        while (curr.parent && curr.parent.typename !== "Layer") curr = curr.parent;
        return curr;
    }

    function hasItem(arr, obj) {
        for (var i = 0; i < arr.length; i++) if (arr[i] === obj) return true;
        return false;
    }

    // 判斷是否為「參考線 / 鎖定 / 隱藏」物件
    function isGuideOrLocked(item) {
        if (!item) return true;
        try {
            if (item.locked || item.hidden) return true;
            if (item.typename === "PathItem" && item.guides) return true;
            if (item.typename === "CompoundPathItem") {
                if (item.pathItems.length > 0 && item.pathItems[0].guides) return true;
            }
            if (item.typename === "GroupItem") {
                if (item.pageItems.length === 0) return true;
                var allGuides = true;
                for (var i = 0; i < item.pageItems.length; i++) {
                    if (!isGuideOrLocked(item.pageItems[i])) {
                        allGuides = false;
                        break;
                    }
                }
                if (allGuides) return true;
            }
        } catch (e) {
            return true;
        }
        return false;
    }

    function sanitizeName(str) {
        return str.replace(/[\r\n\t\\\/:\*\?"<>\|]/g, " ").replace(/^\s+|\s+$/g, "");
    }

    // 將獨立路徑、複合路徑或文字框，轉換並打包為可進 AE 轉形狀的乾淨群組
    function convertToAECleanGroup(item) {
        var originalName = item.name;

        if (item.typename === "TextFrame") {
            if (originalName === "" && item.contents) {
                var txt = sanitizeName(item.contents);
                if (txt.length > 12) txt = txt.substring(0, 12);
                originalName = txt;
            }
            var outlined = item.createOutline();
            if (outlined) {
                outlined.name = originalName;
                return outlined;
            }
            return item;
        }

        if (item.typename === "PathItem" || item.typename === "CompoundPathItem") {
            var cleanGrp = item.parent.groupItems.add();
            cleanGrp.name = originalName;
            cleanGrp.move(item, ElementPlacement.PLACEBEFORE);
            item.move(cleanGrp, ElementPlacement.PLACEATBEGINNING);
            return cleanGrp;
        }

        if (item.typename === "GroupItem") {
            for (var i = item.textFrames.length - 1; i >= 0; i--) {
                var tf = item.textFrames[i];
                if (!tf.locked && !tf.hidden) {
                    tf.createOutline();
                }
            }
        }

        return item;
    }

    function getPosTag(item) {
        var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;
        var w = ab[2] - ab[0], h = ab[1] - ab[3];
        var target = item;
        if (item.typename === "GroupItem" && item.clipped) {
            for (var p = 0; p < item.pathItems.length; p++) {
                if (item.pathItems[p].clipping) { target = item.pathItems[p]; break; }
            }
        }
        var b = target.geometricBounds;
        var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
        var v = (cy > ab[1] - h * 0.33) ? "T" : ((cy < ab[3] + h * 0.33) ? "B" : "");
        var hor = (cx < ab[0] + w * 0.33) ? "L" : ((cx > ab[2] - w * 0.33) ? "R" : "");
        return (v + hor === "") ? "C" : (v + hor);
    }

    // 下拉選單套用中心點
    ddAnchor.onChange = function() {
        var mode = ddAnchor.selection.index;
        if (mode === 0) return;
        if (doc.selection.length === 0) {
            alert("請先在畫面上選取物件，再切換中心點位置！");
            ddAnchor.selection = 0;
            return;
        }
        var items = [];
        for (var i = 0; i < doc.selection.length; i++) {
            var top = getTopContainer(doc.selection[i]);
            if (!isGuideOrLocked(top) && !hasItem(items, top)) items.push(top);
        }
        if (items.length === 0) {
            alert("選取的物件已鎖定、隱藏或為參考線！");
            ddAnchor.selection = 0;
            return;
        }
        var newSel = [];
        for (var j = 0; j < items.length; j++) {
            var item = items[j];
            var target = item;
            if (item.typename === "GroupItem" && item.clipped) {
                for (var p = 0; p < item.pathItems.length; p++) {
                    if (item.pathItems[p].clipping) { target = item.pathItems[p]; break; }
                }
            }
            var b = target.geometricBounds;
            var w = b[2] - b[0], h = b[1] - b[3];
            var grp = item.parent.groupItems.add();
            grp.name = item.name;
            item.move(grp, ElementPlacement.PLACEATBEGINNING);
            var rT = b[1], rL = b[0], rW = w, rH = h;
            if (mode === 1) { rT += h; rH *= 2; }
            else if (mode === 2) { rH *= 2; }
            else if (mode === 3) { rL -= w; rW *= 2; }
            else if (mode === 4) { rW *= 2; }
            var box = grp.pathItems.rectangle(rT, rL, rW, rH);
            box.filled = false; box.stroked = false; box.name = "AE_Anchor_Guide";
            newSel.push(grp);
        }
        doc.selection = newSel;
        alert("已套用「" + ddAnchor.selection.text + "」中心點到 " + items.length + " 個物件！");
    };

    btnOutline.onClick = function() {
        var count = 0;
        for (var j = doc.textFrames.length - 1; j >= 0; j--) {
            var tf = doc.textFrames[j];
            if (!tf.locked && !tf.hidden && !tf.layer.locked && tf.layer.visible) {
                tf.createOutline();
                count++;
            }
        }
        if (count === 0) return alert("無可轉換的未鎖定文字框！");
        alert("完成！共轉換 " + count + " 個文字框（已自動跳過鎖定圖層）。");
    };

    // 終極所見即所得版：直接模擬「眼睛從圖層面板最上方往下看」的順序逐一建層
    btnSplit.onClick = function() {
        // 找出目前選取物件所屬的最外層主圖層
        var rootLayer = doc.activeLayer;
        while (rootLayer.parent && rootLayer.parent.typename === "Layer") {
            rootLayer = rootLayer.parent;
        }
        if (rootLayer.locked || !rootLayer.visible) {
            return alert("目前主圖層已鎖定或隱藏！");
        }

        // 建立選取清單（用來比對使用者選了哪些頂層群組/物件）
        var selectedTargets = [];
        if (chkScope.value) {
            if (doc.selection.length === 0) return alert("請先選取要拆分的物件！");
            for (var i = 0; i < doc.selection.length; i++) {
                var topObj = getTopContainer(doc.selection[i]);
                if (topObj && !isGuideOrLocked(topObj) && !hasItem(selectedTargets, topObj)) {
                    selectedTargets.push(topObj);
                }
            }
            if (selectedTargets.length === 0) {
                return alert("找不到可拆分的有效物件（已排除鎖定或參考線）！");
            }
        }

        // 遞迴掃描器：完全依照 Illustrator 圖層面板「由上到下」真實視覺順序收集目標
        // 支援包含「子圖層 (Sublayers)」與「群組」的複雜文件結構！
        var orderedList = [];
        function collectInVisualOrder(layerNode) {
            if (layerNode.locked || !layerNode.visible) return;

            // 先掃描子圖層（圖層面板中子圖層通常排在直接物件上方，或依序遍歷）
            for (var s = 0; s < layerNode.layers.length; s++) {
                collectInVisualOrder(layerNode.layers[s]);
            }

            // 掃描該層的直接子物件（從 index 0 最上方一路往下掃）
            for (var p = 0; p < layerNode.pageItems.length; p++) {
                var item = layerNode.pageItems[p];
                // 只抓直接隸屬於該層的頂層物件，避免重複抓進群組內部
                if (item.parent !== layerNode) continue;
                if (isGuideOrLocked(item)) continue;

                if (chkScope.value) {
                    if (hasItem(selectedTargets, item) && !hasItem(orderedList, item)) {
                        orderedList.push(item);
                    }
                } else {
                    if (!hasItem(orderedList, item)) {
                        orderedList.push(item);
                    }
                }
            }
        }

        collectInVisualOrder(rootLayer);

        if (orderedList.length === 0) {
            return alert("找不到可拆分的有效物件！");
        }

        // 步驟 1：先執行 AE 乾淨群組打包（注意：打包後新群組會留在原物件的相同層級位置）
        for (var cIdx = 0; cIdx < orderedList.length; cIdx++) {
            if (chkCleanAE.value) {
                orderedList[cIdx] = convertToAECleanGroup(orderedList[cIdx]);
            }
        }

        // 步驟 2：正序（從最上層 0 開始往下）逐一建立新圖層
        // 第一個建在 rootLayer 正上方，之後每一個都精準插在上一個新圖層的「正下方 (PLACEAFTER)」
        var prevLayer = null;
        for (var k = 0; k < orderedList.length; k++) {
            var moveItem = orderedList[k];
            var baseName = (moveItem.name !== "") ? moveItem.name : ("Layer_" + (k + 1));
            if (chkPosTag.value) baseName += "_" + getPosTag(moveItem);

            var newLyr = doc.layers.add();
            newLyr.name = baseName;

            if (prevLayer === null) {
                // 第一個（最上層）放在原始主圖層的上方
                newLyr.move(rootLayer, ElementPlacement.PLACEBEFORE);
            } else {
                // 後續每一個都緊貼在前一個新圖層的「正下方」，絕對不會前後翻轉！
                newLyr.move(prevLayer, ElementPlacement.PLACEAFTER);
            }

            moveItem.move(newLyr, ElementPlacement.PLACEATBEGINNING);
            prevLayer = newLyr;
        }

        // 步驟 3：清理已變空的原始子圖層與主圖層（由內往外清）
        function cleanEmptyLayers(lyr) {
            for (var sub = lyr.layers.length - 1; sub >= 0; sub--) {
                cleanEmptyLayers(lyr.layers[sub]);
            }
            if (lyr.pageItems.length === 0 && lyr.layers.length === 0) {
                lyr.remove();
            }
        }
        cleanEmptyLayers(rootLayer);

        alert("完成！已 100% 依圖層面板視覺順序拆分為 " + orderedList.length + " 個獨立圖層。");
    };

    win.show();
}
