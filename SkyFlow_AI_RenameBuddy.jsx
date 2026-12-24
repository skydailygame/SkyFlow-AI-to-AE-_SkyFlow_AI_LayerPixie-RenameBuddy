// ================= [第 1 段開始] =================
// SkyFlow | 改名小夥伴 (緊湊縮圖網格 + 垂直滾動條 + 進度條版)
#target illustrator

if (app.documents.length === 0) {
    alert("請先開啟一個 Illustrator 文件！");
} else {
    var doc = app.activeDocument;
    showRenameDialog();
}

function showRenameDialog() {
    var win = new Window("dialog", "SkyFlow | 改名小夥伴", undefined, {resizeable: true});
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 8;
    win.margins = 12;

    // 頂部工具列
    var topRow = win.add("group");
    topRow.orientation = "row";
    topRow.alignChildren = ["fill", "center"];
    var lblHint = topRow.add("statictext", undefined, "點擊選取（支援 Shift 連選 / Ctrl 多選，視窗可拉大）：");
    lblHint.alignment = ["left", "center"];

    var sizeGroup = topRow.add("group");
    sizeGroup.orientation = "row";
    sizeGroup.alignment = ["right", "center"];
    sizeGroup.spacing = 4;
    sizeGroup.add("statictext", undefined, "縮圖大小：");
    var ddThumbSize = sizeGroup.add("dropdownlist", undefined, ["極小 (20px)", "標準 (32px)", "大圖 (48px)"]);
    ddThumbSize.selection = 1;
    ddThumbSize.preferredSize.width = 100;

     // 快捷操作提示列（完整顯示多選與鍵盤捲動說明）
     var lblHint = win.add("statictext", undefined, "💡 選取：Shift 連選 / Ctrl 多選 ｜ 捲動：鍵盤 ↑ ↓ 逐列、PageUp / PageDown 翻頁");
     lblHint.graphics.foregroundColor = lblHint.graphics.newPen(lblHint.graphics.PenType.SOLID_COLOR, [0.68, 0.72, 0.78], 1);
    var thumbFolder = new Folder(Folder.temp.fsName + "/SkyFlow_Thumbs_" + new Date().getTime());
    if (!thumbFolder.exists) thumbFolder.create();

    var thumbFiles = [];
    var currentThumbSize = 32;
    var selectedMap = {};
    var lastClickedIdx = -1;
    var scrollOffset = 0;

    // 自訂緊湊列表外框（左側列表自動填滿 + 右側細長垂直捲動軸）
    var listWrapper = win.add("panel");
    listWrapper.orientation = "row";
    listWrapper.alignChildren = ["fill", "fill"];
    listWrapper.alignment = ["fill", "fill"];
    listWrapper.spacing = 0;
    listWrapper.margins = 2;
    listWrapper.preferredSize.width = 420;
    listWrapper.preferredSize.height = 360;

    var rowsArea = listWrapper.add("group");
    rowsArea.orientation = "column";
    rowsArea.alignChildren = ["fill", "top"];
    rowsArea.alignment = ["fill", "fill"];
    rowsArea.spacing = 2;
    rowsArea.margins = 4;

    var scrollBar = listWrapper.add("scrollbar", undefined, 0, 0, 100);
    scrollBar.alignment = ["right", "fill"];
    scrollBar.preferredSize.width = 14;
    scrollBar.preferredSize.height = 350;

    var visibleRowWidgets = [];
    var totalLayers = doc.layers.length;
// ================= [第 1 段結束] =================
// ================= [第 2 段開始] =================
function generateThumbnails() {
    var progWin = new Window("palette", "SkyFlow | 正在產生圖層預覽");
    progWin.orientation = "column";
    progWin.alignChildren = ["fill", "top"];
    progWin.margins = 15;
    progWin.spacing = 8;

    var progText = progWin.add("statictext", undefined, "準備掃描圖層...");
    progText.preferredSize.width = 280;
    var progBar = progWin.add("progressbar", undefined, 0, Math.max(1, totalLayers));
    progBar.preferredSize.width = 280;
    progBar.preferredSize.height = 14;
    progWin.show();

    for (var c = 0; c < thumbFiles.length; c++) {
        if (thumbFiles[c] && thumbFiles[c].exists) {
            try { thumbFiles[c].remove(); } catch (e) {}
        }
    }
    thumbFiles = [];

    var origVis = [];
    for (var i = 0; i < totalLayers; i++) {
        origVis.push(doc.layers[i].visible);
        doc.layers[i].visible = false;
    }

    var pngOpts = new ExportOptionsPNG24();
    pngOpts.transparency = true;
    pngOpts.antiAliasing = true;
    pngOpts.artBoardClipping = false;

    for (var j = 0; j < totalLayers; j++) {
        var lyr = doc.layers[j];
        progBar.value = j + 1;
        progText.text = "產生縮圖 (" + (j + 1) + " / " + totalLayers + ")：" + lyr.name;
        progWin.update();

        var f = new File(thumbFolder.fsName + "/thumb_" + j + ".png");

        if (lyr.pageItems.length > 0) {
            lyr.visible = true;
            var b = lyr.pageItems[0].visibleBounds;
            for (var p = 1; p < lyr.pageItems.length; p++) {
                var pb = lyr.pageItems[p].visibleBounds;
                if (pb[0] < b[0]) b[0] = pb[0];
                if (pb[1] > b[1]) b[1] = pb[1];
                if (pb[2] > b[2]) b[2] = pb[2];
                if (pb[3] < b[3]) b[3] = pb[3];
            }
            var w = Math.max(1, b[2] - b[0]);
            var h = Math.max(1, b[1] - b[3]);
            var maxSide = Math.max(w, h);

            var scalePercent = (currentThumbSize / maxSide) * 100;
            if (scalePercent > 600) scalePercent = 600;
            if (scalePercent < 2) scalePercent = 2;

            pngOpts.horizontalScale = scalePercent;
            pngOpts.verticalScale = scalePercent;

            try {
                doc.exportFile(f, ExportType.PNG24, pngOpts);
            } catch (e) {}
            lyr.visible = false;
        }
        thumbFiles.push(f.exists ? f : null);
    }

    for (var k = 0; k < totalLayers; k++) {
        doc.layers[k].visible = origVis[k];
    }

    progWin.close();
}

    // 通用滾輪處理函式（供每一列的所有子元件共用）
    function handleWheelScroll(e) {
        if (!scrollBar.enabled) return;
        var rawDelta = 0;
        if (typeof e.wheelDelta !== "undefined" && e.wheelDelta !== 0) {
            rawDelta = (e.wheelDelta < 0) ? 1 : -1;
        } else if (typeof e.detail !== "undefined" && e.detail !== 0) {
            rawDelta = (e.detail > 0) ? 1 : -1;
        }
        if (rawDelta !== 0) {
            var step = rawDelta * 2;
            scrollOffset = Math.max(0, Math.min(scrollBar.maxvalue, scrollOffset + step));
            scrollBar.value = scrollOffset;
            renderVisibleRows();
        }
    }

    function buildViewportRows() {
        while (rowsArea.children.length > 0) {
            rowsArea.remove(rowsArea.children[0]);
        }
        visibleRowWidgets = [];

        var rowHeight = currentThumbSize + 6;
        var availHeight = listWrapper.size ? listWrapper.size.height : 360;
        var maxRows = Math.max(4, Math.floor((availHeight - 10) / (rowHeight + 2)));

        for (var r = 0; r < maxRows; r++) {
            var rowGrp = rowsArea.add("group");
            rowGrp.orientation = "row";
            rowGrp.alignChildren = ["left", "center"];
            rowGrp.alignment = ["fill", "top"];
            rowGrp.spacing = 8;
            rowGrp.margins = 2;
            rowGrp.preferredSize.height = rowHeight;
            rowGrp.layerIndex = -1;

            var imgSlot = rowGrp.add("group");
            imgSlot.orientation = "column";
            imgSlot.alignChildren = ["center", "center"];
            imgSlot.preferredSize.width = currentThumbSize + 4;
            imgSlot.preferredSize.height = currentThumbSize;

            var imgCtrl = imgSlot.add("image", undefined, undefined);
            imgCtrl.preferredSize.width = currentThumbSize;
            imgCtrl.preferredSize.height = currentThumbSize;

            var lblCtrl = rowGrp.add("statictext", undefined, "");
            lblCtrl.alignment = ["fill", "center"];

            (function(targetRow) {
                function handleRowClick(e) {
                    var idx = targetRow.layerIndex;
                    if (idx < 0 || idx >= totalLayers) return;

                    var shiftPressed = ScriptUI.environment.keyboardState.shiftKey;
                    var ctrlPressed = ScriptUI.environment.keyboardState.ctrlKey || ScriptUI.environment.keyboardState.metaKey;

                    if (shiftPressed && lastClickedIdx >= 0) {
                        var start = Math.min(lastClickedIdx, idx);
                        var end = Math.max(lastClickedIdx, idx);
                        if (!ctrlPressed) selectedMap = {};
                        for (var s = start; s <= end; s++) selectedMap[s] = true;
                    } else if (ctrlPressed) {
                        if (selectedMap[idx]) delete selectedMap[idx];
                        else selectedMap[idx] = true;
                        lastClickedIdx = idx;
                    } else {
                        selectedMap = {};
                        selectedMap[idx] = true;
                        lastClickedIdx = idx;
                    }
                    renderVisibleRows();
                }

                function handleRowDoubleClick(e) {
                    var idx = targetRow.layerIndex;
                    if (idx < 0 || idx >= totalLayers) return;
                    fillPrefixFromLayer(idx);
                }

                // 同時綁定點擊、雙擊帶入名稱與滾輪事件
                var targets = [targetRow, imgSlot, imgCtrl, lblCtrl];
                for (var t = 0; t < targets.length; t++) {
                    targets[t].addEventListener("mousedown", handleRowClick);
                    targets[t].addEventListener("dblclick", handleRowDoubleClick);
                    targets[t].addEventListener("mousewheel", handleWheelScroll);
                }

            })(rowGrp);

            visibleRowWidgets.push({
                row: rowGrp,
                img: imgCtrl,
                lbl: lblCtrl
            });
        }

        // 讓底層容器也支援滾輪（滑鼠停在列與列之間的縫隙也能滾）
        rowsArea.addEventListener("mousewheel", handleWheelScroll);
        listWrapper.addEventListener("mousewheel", handleWheelScroll);

        var maxScroll = Math.max(0, totalLayers - maxRows);
        scrollBar.minvalue = 0;
        scrollBar.maxvalue = maxScroll;
        if (scrollOffset > maxScroll) scrollOffset = maxScroll;
        scrollBar.value = scrollOffset;
        scrollBar.enabled = (maxScroll > 0);

        renderVisibleRows();
        win.layout.layout(true);
    }


function renderVisibleRows() {
    var g = win.graphics;
    var brushSelected = g.newBrush(g.BrushType.SOLID_COLOR, [0.18, 0.42, 0.72, 1]);
    var brushNormal = g.newBrush(g.BrushType.SOLID_COLOR, [0.22, 0.22, 0.22, 1]);

    for (var r = 0; r < visibleRowWidgets.length; r++) {
        var wObj = visibleRowWidgets[r];
        var lyrIdx = scrollOffset + r;

        if (lyrIdx < totalLayers) {
            wObj.row.visible = true;
            wObj.row.layerIndex = lyrIdx;
            wObj.lbl.text = (lyrIdx + 1) + ". " + doc.layers[lyrIdx].name;

            if (thumbFiles[lyrIdx] && thumbFiles[lyrIdx].exists) {
                try { wObj.img.image = ScriptUI.newImage(thumbFiles[lyrIdx]); } catch (e) {}
            } else {
                wObj.img.image = undefined;
            }

            wObj.row.graphics.backgroundColor = selectedMap[lyrIdx] ? brushSelected : brushNormal;
        } else {
            wObj.row.visible = false;
            wObj.row.layerIndex = -1;
        }
    }
}

generateThumbnails();
buildViewportRows();
// ================= [第 2 段結束] =================
// ================= [第 3 段開始] =================
scrollBar.onChanging = scrollBar.onChange = function() {
    scrollOffset = Math.round(scrollBar.value);
    renderVisibleRows();
};

    // 關鍵修正：將滾輪事件綁定在整個視窗 (win) 並啟用捕獲階段 (true)
    // 同時相容 Windows (wheelDelta) 與 Mac (detail)，滑鼠停在縮圖或文字上都能順暢滾動
    win.addEventListener("mousewheel", function(e) {
        if (!scrollBar.enabled) return;
        var rawDelta = 0;
        if (typeof e.wheelDelta !== "undefined" && e.wheelDelta !== 0) {
            rawDelta = (e.wheelDelta < 0) ? 1 : -1;
        } else if (typeof e.detail !== "undefined" && e.detail !== 0) {
            rawDelta = (e.detail > 0) ? 1 : -1;
        }
        if (rawDelta !== 0) {
            var step = rawDelta * 2; // 滾輪每格移動 2 列，瀏覽更流暢
            scrollOffset = Math.max(0, Math.min(scrollBar.maxvalue, scrollOffset + step));
            scrollBar.value = scrollOffset;
            renderVisibleRows();
        }
    }, true);


win.onResizing = win.onResize = function() {
    this.layout.resize();
    buildViewportRows();
};

ddThumbSize.onChange = function() {
    var idx = ddThumbSize.selection.index;
    if (idx === 0) currentThumbSize = 20;
    else if (idx === 1) currentThumbSize = 32;
    else currentThumbSize = 48;

    generateThumbnails();
    buildViewportRows();
};

var bottomPanel = win.add("group");
bottomPanel.orientation = "column";
bottomPanel.alignChildren = ["fill", "bottom"];
bottomPanel.spacing = 8;

var row1 = bottomPanel.add("group");
row1.orientation = "row";
row1.alignChildren = ["left", "center"];
row1.add("statictext", undefined, "前綴名稱：");
var txtPrefix = row1.add("edittext", undefined, "Item_");
txtPrefix.characters = 16;
var btnGrabName = row1.add("button", undefined, "📋 帶入選取名");
btnGrabName.preferredSize.height = 24;

var chkNum = row1.add("checkbox", undefined, "流水號 起始：");
chkNum.value = true;
var txtStart = row1.add("edittext", undefined, "1");
txtStart.characters = 3;

var chkKeepTag = bottomPanel.add("checkbox", undefined, "改名時保留尾端方位標記（如 _TL, _R, _C）");
chkKeepTag.value = true;

var btnRow = bottomPanel.add("group");
btnRow.orientation = "row";
btnRow.alignChildren = ["fill", "center"];
var btnSelectAll = btnRow.add("button", undefined, "全選");
btnSelectAll.preferredSize.height = 28;
var btnRename = btnRow.add("button", undefined, "套用新名稱");
btnRename.preferredSize.height = 28;
var btnTagOnly = btnRow.add("button", undefined, "僅補上方位標記");
btnTagOnly.preferredSize.height = 28;
var btnCheckDup = btnRow.add("button", undefined, "🔍 檢查重名");
btnCheckDup.preferredSize.height = 28;
var btnClose = btnRow.add("button", undefined, "完成", {name: "ok"});
btnClose.preferredSize.height = 28;

var divider = bottomPanel.add("panel");
divider.alignment = ["fill", "top"];
divider.preferredSize.height = 2;

var footer = bottomPanel.add("statictext", undefined, "DESIGNED BY SKYDAILYGAME");
footer.alignment = ["center", "top"];
footer.graphics.foregroundColor = footer.graphics.newPen(footer.graphics.PenType.SOLID_COLOR, [0.55, 0.58, 0.62], 1);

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

function getSelectedSortedIndices() {
    var indices = [];
    for (var key in selectedMap) {
        if (selectedMap.hasOwnProperty(key) && selectedMap[key]) {
            indices.push(parseInt(key, 10));
        }
    }
    indices.sort(function(a, b) { return a - b; });
    return indices;
}

btnSelectAll.onClick = function() {
    var currentSelCount = getSelectedSortedIndices().length;
    selectedMap = {};
    if (currentSelCount < totalLayers) {
        for (var i = 0; i < totalLayers; i++) selectedMap[i] = true;
    }
    renderVisibleRows();
};
    // 智能吸取指定圖層名稱並自動拆解前綴與接續編號（免手打！）
    function fillPrefixFromLayer(layerIdx) {
        var rawName = doc.layers[layerIdx].name;
        // 先剝除尾端方位標記 (_TL, _B, _C 等)
        var cleanName = rawName.replace(/_(TL|TR|BL|BR|T|B|L|R|C)$/, "");
        // 再剝除尾端既有的數字編號（例如 S_sheep_ear01 -> S_sheep_ear）
        var basePrefix = cleanName.replace(/\d+$/, "");

        txtPrefix.text = basePrefix;
        if (chkNum.value) {
            txtStart.text = String(getNextAvailableNumber(basePrefix));
        }
    }

    btnGrabName.onClick = function() {
        var sortedIndices = getSelectedSortedIndices();
        if (sortedIndices.length === 0) return alert("請先點選一個要參考名稱的圖層！");
        fillPrefixFromLayer(sortedIndices[0]);
    };

    // 輔助函式：掃描全文件，找出相同「前綴名稱」目前已使用的最大流水號
    function getNextAvailableNumber(prefixStr) {
        var maxNum = 0;
        // 跳脫正則特殊字元，避免前綴包含括號或點號時出錯
        var escapedPrefix = prefixStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        var regex = new RegExp("^" + escapedPrefix + "(\\d+)(?:_(?:TL|TR|BL|BR|T|B|L|R|C))?$");

        for (var i = 0; i < doc.layers.length; i++) {
            var match = doc.layers[i].name.match(regex);
            if (match && match[1]) {
                var foundNum = parseInt(match[1], 10);
                if (!isNaN(foundNum) && foundNum > maxNum) {
                    maxNum = foundNum;
                }
            }
        }
        return maxNum + 1;
    }

    // 當你修改「前綴名稱」時，自動偵測該前綴目前編到幾號並填入下一號
    txtPrefix.onChange = function() {
        if (chkNum.value) {
            txtStart.text = String(getNextAvailableNumber(txtPrefix.text));
        }
    };

    btnRename.onClick = function() {
        var sortedIndices = getSelectedSortedIndices();
        if (sortedIndices.length === 0) return alert("請先選取至少一個圖層！");
        var prefix = txtPrefix.text;
        var startNum = parseInt(txtStart.text, 10);
        if (isNaN(startNum)) startNum = 1;

        for (var i = 0; i < sortedIndices.length; i++) {
            var idx = sortedIndices[i];
            var oldName = doc.layers[idx].name;
            var suffix = "";
            if (chkKeepTag.value) {
                var m = oldName.match(/_(TL|TR|BL|BR|T|B|L|R|C)$/);
                if (m) suffix = m[0];
            }
            var newName = prefix;
            if (chkNum.value) {
                var num = startNum + i;
                newName += (num < 10) ? ("0" + num) : num;
            }
            doc.layers[idx].name = newName + suffix;
        }

        // 關鍵升級：命名完成後，自動掃描並將起始輸入框更新為「下一號」（例如編完 01~03 後自動變 4）
        if (chkNum.value) {
            txtStart.text = String(getNextAvailableNumber(prefix));
        }

        renderVisibleRows();
    };


btnTagOnly.onClick = function() {
    var sortedIndices = getSelectedSortedIndices();
    if (sortedIndices.length === 0) return alert("請先選取至少一個圖層！");

    for (var i = 0; i < sortedIndices.length; i++) {
        var lyr = doc.layers[sortedIndices[i]];
        if (lyr.pageItems.length > 0) {
            var clean = lyr.name.replace(/_(TL|TR|BL|BR|T|B|L|R|C)$/, "");
            lyr.name = clean + "_" + getPosTag(lyr.pageItems[0]);
        }
    }
    renderVisibleRows();
};
    // 核心功能：掃描全文件是否有重複的圖層名稱（進 AE 防呆必備）
    function checkDuplicateLayers(isClosing) {
        var nameMap = {};
        var duplicates = [];

        for (var i = 0; i < doc.layers.length; i++) {
            var lName = doc.layers[i].name;
            if (!nameMap.hasOwnProperty(lName)) {
                nameMap[lName] = [i];
            } else {
                nameMap[lName].push(i);
                duplicates.push(i);
            }
        }

        if (duplicates.length === 0) {
            if (!isClosing) {
                alert("✅ 檢查通過！全文件 " + doc.layers.length + " 個圖層名稱皆無重複，可安心匯入 AE。");
            }
            return true;
        }

        var msgLines = ["⚠️ 發現 " + duplicates.length + " 個重複的圖層名稱（進 AE 容易錯亂）：\n"];
        var shownCount = 0;
        for (var key in nameMap) {
            if (nameMap.hasOwnProperty(key) && nameMap[key].length > 1) {
                var idxs = nameMap[key];
                var rowNums = [];
                for (var k = 0; k < idxs.length; k++) rowNums.push("#" + (idxs[k] + 1));
                msgLines.push("• 「" + key + "」出現在第 " + rowNums.join("、") + " 層");
                shownCount++;
                if (shownCount >= 8) {
                    msgLines.push("...（其餘重複項目已自動在列表中反白標記）");
                    break;
                }
            }
        }
        msgLines.push("\n是否要自動幫重複的圖層加上「_dup1, _dup2」區分？\n（選「否」則在列表中反白選取這些圖層讓你手動改名）");

        selectedMap = {};
        for (var d = 0; d < duplicates.length; d++) {
            selectedMap[duplicates[d]] = true;
        }
        scrollOffset = Math.max(0, Math.min(scrollBar.maxvalue, duplicates[0]));
        scrollBar.value = scrollOffset;
        renderVisibleRows();

        var autoFix = confirm(msgLines.join("\n"));
        if (autoFix) {
            for (var key2 in nameMap) {
                if (nameMap.hasOwnProperty(key2) && nameMap[key2].length > 1) {
                    var dupIdxs = nameMap[key2];
                    for (var m = 1; m < dupIdxs.length; m++) {
                        var targetLyr = doc.layers[dupIdxs[m]];
                        var tagMatch = targetLyr.name.match(/_(TL|TR|BL|BR|T|B|L|R|C)$/);
                        if (tagMatch) {
                            var base = targetLyr.name.replace(/_(TL|TR|BL|BR|T|B|L|R|C)$/, "");
                            targetLyr.name = base + "_dup" + m + tagMatch[0];
                        } else {
                            targetLyr.name = targetLyr.name + "_dup" + m;
                        }
                    }
                }
            }
            renderVisibleRows();
            alert("🎉 已自動區分所有重複圖層名稱！");
            return true;
        }
        return false;
    }

    btnCheckDup.onClick = function() {
        checkDuplicateLayers(false);
    };

    btnClose.onClick = function() {
        var isClean = checkDuplicateLayers(true);
        if (isClean) {
            win.close();
        }
    };

win.onClose = function() {
    for (var c = 0; c < thumbFiles.length; c++) {
        if (thumbFiles[c] && thumbFiles[c].exists) {
            try { thumbFiles[c].remove(); } catch (e) {}
        }
    }
    if (thumbFolder && thumbFolder.exists) {
        try { thumbFolder.remove(); } catch (e) {}
    }
};

// 關鍵修正：開啟前先強制計算完整版面尺寸，確保底部按鈕與簽名 100% 完整顯示
win.layout.layout(true);
win.minimumSize = win.size;

win.onShow = function() {
    win.layout.layout(true);
    buildViewportRows();
};
    // 支援鍵盤 ↑ / ↓ / PageUp / PageDown 快速捲動列表
    win.addEventListener("keydown", function(e) {
        if (!scrollBar.enabled) return;
        var step = 0;
        if (e.keyName === "Down") step = 1;
        else if (e.keyName === "Up") step = -1;
        else if (e.keyName === "PageDown") step = 5;
        else if (e.keyName === "PageUp") step = -5;

        if (step !== 0) {
            scrollOffset = Math.max(0, Math.min(scrollBar.maxvalue, scrollOffset + step));
            scrollBar.value = scrollOffset;
            renderVisibleRows();
        }
    });

win.show();
}
// ================= [第 3 段結束] =================
