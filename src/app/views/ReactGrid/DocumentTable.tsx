// const records = {
//     "sheets": {
//         "sheet1": {
//             "name": "Brand Sales",
//             "columns": [
//                 { "id": "a", "name": "Brand", "width": 160 },
//                 { "id": "b", "name": "Jan", "width": 100 },
//                 { "id": "c", "name": "Feb", "width": 100 },
//                 { "id": "d", "name": "Mar", "width": 100 },
//                 { "id": "e", "name": "Apr", "width": 100 },
//                 { "id": "f", "name": "May", "width": 100 },
//                 { "id": "g", "name": "Jun", "width": 100 },
//                 { "id": "h", "name": "Jul", "width": 100 },
//                 { "id": "i", "name": "Aug", "width": 100 },
//                 { "id": "j", "name": "Sep", "width": 100 },
//                 { "id": "k", "name": "Oct", "width": 100 },
//                 { "id": "l", "name": "Nov", "width": 100 },
//                 { "id": "m", "name": "Dec", "width": 100 },
//                 { "id": "n", "name": "Total", "width": 120 }
//             ],
//             "rows": [
//                 {
//                     "rowId": "row-1",
//                     "cells": {
//                         "a": { "type": "header", "text": "BAYER PAIN" },
//                         "b": { "type": "header", "text": "Jan" },
//                         "c": { "type": "header", "text": "Feb" },
//                         "d": { "type": "header", "text": "Mar" },
//                         "e": { "type": "header", "text": "Apr" },
//                         "f": { "type": "header", "text": "May" },
//                         "g": { "type": "header", "text": "Jun" },
//                         "h": { "type": "header", "text": "Jul" },
//                         "i": { "type": "header", "text": "Aug" },
//                         "j": { "type": "header", "text": "Sep" },
//                         "k": { "type": "header", "text": "Oct" },
//                         "l": { "type": "header", "text": "Nov" },
//                         "m": { "type": "header", "text": "Dec" },
//                         "n": { "type": "header", "text": "Total" }
//                     }
//                 },
//                 {
//                     "rowId": "row-2",
//                     "cells": {
//                         "a": { "type": "text", "text": "2023 FEC" },
//                         "b": { "type": "currency", "text": "$2,05,087" },
//                         "c": { "type": "currency", "text": "$2,06,509" },
//                         "d": { "type": "currency", "text": "$2,49,210" },
//                         "e": { "type": "currency", "text": "$1,85,249" },
//                         "f": { "type": "currency", "text": "$1,84,360" },
//                         "g": { "type": "currency", "text": "$2,20,940" },
//                         "h": { "type": "currency", "text": "$1,64,544" },
//                         "i": { "type": "currency", "text": "$1,76,192" },
//                         "j": { "type": "currency", "text": "$2,17,727" },
//                         "k": { "type": "currency", "text": "$1,77,015" },
//                         "l": { "type": "currency", "text": "$2,16,898" },
//                         "m": { "type": "currency", "text": "$1,96,770" },
//                         "n": { "type": "currency", "text": "$24,00,502" }
//                     },
//                     "comments": {
//                         "n": "Sum of Jan–Dec"
//                     }
//                 },
//                 {
//                     "rowId": "row-3",
//                     "cells": {
//                         "a": { "type": "text", "text": "2023 FEC" },
//                         "b": { "type": "currency", "text": "$2,05,087" },
//                         "c": { "type": "currency", "text": "$2,06,509" },
//                         "d": { "type": "currency", "text": "$2,49,210" },
//                         "e": { "type": "currency", "text": "$1,85,249" },
//                         "f": { "type": "currency", "text": "$1,84,360" },
//                         "g": { "type": "currency", "text": "$2,20,940" },
//                         "h": { "type": "currency", "text": "$1,64,544" },
//                         "i": { "type": "currency", "text": "$1,76,192" },
//                         "j": { "type": "currency", "text": "$2,17,727" },
//                         "k": { "type": "currency", "text": "$1,77,015" },
//                         "l": { "type": "currency", "text": "$2,16,898" },
//                         "m": { "type": "currency", "text": "$1,96,770" },
//                         "n": { "type": "currency", "text": "$24,00,502" }
//                     },
//                     "comments": {
//                     }
//                 }
//             ]
//         }
//     }
// }

"use client"

import React, { FC, useEffect, useMemo, useState } from "react";
import initialRecords from "@/lib/record.json";
import {
    ReactGrid,
    Column,
    Row,
    CellChange,
    TextCell,
    Id,
    MenuOption,
    SelectionMode,
    CellLocation,
    HeaderCell,
} from "@silevis/reactgrid";
import { InputText } from "primereact/inputtext";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button } from "primereact/button";
import { TabPanel, TabView } from "primereact/tabview";
import { CommentCellTemplate } from "@/app/components/CommentCellTemplate";
import CommentDialog from "@/app/components/CommentDialog";
import { ChromePicker } from "react-color";
import { AppUser } from "@/types";

import "@silevis/reactgrid/styles.css";
import { Dropdown } from "primereact/dropdown";

type SheetKey = keyof typeof initialRecords.sheets;

const ROW_NUM_COL: Column = { columnId: "__rowNumber", width: 50, resizable: false };

const quarterMap: Record<string, string[]> = {
    Q1: ["Jan", "Feb", "Mar"],
    Q2: ["Apr", "May", "Jun"],
    Q3: ["Jul", "Aug", "Sep"],
    Q4: ["Oct", "Nov", "Dec"],
};

const deepClone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

const makeCommentCell = (text: string, comment?: string, modifiedBy?: string, modifiedAt?: string, cellColor?: string, rowColor?: string, colColor?: string): CommentTextCell => {
    let tooltip = "";
    if (comment) tooltip += `Comment: ${comment}\n`;
    if (modifiedBy && modifiedAt) {
        tooltip += `Last modified by ${modifiedBy} at ${new Date(modifiedAt).toLocaleString()}`;
    }
    console.log({ cellColor, rowColor, colColor });

    const finalColor = cellColor || rowColor || colColor;
    return {
        type: "text",
        text,
        comment: tooltip || undefined,
        // cellColor,
        color: finalColor
    };
}

interface IDocmentTableProps {
    user: AppUser;
}

export interface IRecords {
    sheets: Record<string, IRecordSheet>;
}

export interface IRecordSheet {
    name: string;
    columns: IRecordColumn[];
    rows: IRecordRow[];
}

export interface IRecordColumn {
    id: string;
    name: string;
    width: number;
    colColor?: string;
}

export interface IRecordRow {
    rowId: string;
    cells: Record<string, ICell>;
    comments?: Record<string, string>;
    rowColor?: string;
}

export type CellType = "header" | "text" | "currency";

export interface ICell {
    type: CellType;
    text: string;
    modifiedBy?: string;
    modifiedAt?: string;
    color?: string;
}

export interface CommentTextCell extends TextCell {
    comment?: string;
    color?: string;
}

const dateRageFilter = [
    { name: "All", code: "ALL" },
    { name: "1 Quarter", code: "Q1" },
    { name: "2 Quarter", code: "Q2" },
    { name: "3 Quarter", code: "Q3" },
    { name: "4 Quarter", code: "Q4" },
];

// utility: build rows aligned to visibleColumns
const buildRows = (wb: IRecords, sheetKey: SheetKey, visibleColumns: Column[]): Row[] => {
    const sheet = wb.sheets[sheetKey];
    const dataCols = visibleColumns.filter((c) => c.columnId !== "__rowNumber");
    return sheet.rows.map((r, idx) => ({
        rowId: r.rowId,
        cells: [
            { type: "header", text: String(idx + 1) } as HeaderCell, // row number cell
            ...dataCols.map((col) => {
                const cell = r.cells[col.columnId as keyof typeof r.cells] as ICell | undefined;
                const recordCol = sheet.columns.find(c => c.id === col.columnId);
                const colColor = recordCol?.colColor;
                if (!cell) return makeCommentCell("");
                if (cell.type === "header") return { type: "header", text: cell.text } as HeaderCell;
                return makeCommentCell(
                    cell.text,
                    r.comments?.[col.columnId],
                    cell.modifiedBy,
                    cell.modifiedAt,
                    cell?.color,
                    r.rowColor,
                    colColor
                );
            }),
        ],
    }));

}

const DocumentTable: FC<IDocmentTableProps> = ({ user }) => {
    // workbook in state so changes re-render UI
    const [workbook, setWorkbook] = useState<IRecords>(() => deepClone(initialRecords as IRecords));
    const sheetKeys = Object.keys(workbook.sheets) as SheetKey[];
    const [activeSheet, setActiveSheet] = useState<SheetKey>(sheetKeys[0] || ("sheet1" as SheetKey));

    // visible columns and rows (kept in state)
    const [recordFilter, setRecordFilter] = useState<{ name: string; code: string }>(dateRageFilter[0]);
    const [columns, setColumns] = useState<Column[]>(() => {
        const base = workbook.sheets[activeSheet].columns;
        return [ROW_NUM_COL, ...base.map((c) => ({ columnId: c.id, width: c.width ?? 120, resizable: true }))];
    });
    const rows = useMemo(
        () => buildRows(workbook, activeSheet, columns),
        [workbook, activeSheet, columns]
    );

    // edit / comment state
    const [isOpen, setIsOpen] = useState(false);
    const [pendingChange, setPendingChange] = useState<CellChange<TextCell> | null>(null);
    const [commentText, setCommentText] = useState("");

    // history for undo/redo: array of array-of-changes
    const [history, setHistory] = useState<CellChange<TextCell>[][]>([]);
    const [historyIndex, setHistoryIndex] = useState<number>(-1);

    // color picker state
    const [colorPickerVisible, setColorPickerVisible] = useState(false);
    const [colorTarget, setColorTarget] = useState<{ type: string, rowId?: string; colId?: string } | null>(null);
    const [selectedColor, setSelectedColor] = useState<string>("");

    // keep columns + rows in sync with filter/activeSheet/workbook
    useEffect(() => {
        const filteredCols = getFilteredColumns(workbook, activeSheet, recordFilter);
        setColumns(filteredCols);
    }, [workbook, activeSheet, recordFilter]);

    const getFilteredColumns = (wb: IRecords, sheetKey: SheetKey, quarter: { name: string; code: string }): Column[] => {
        const base = wb.sheets[sheetKey].columns;
        let cols = base;
        if (quarter.code && quarter.code !== "ALL") {
            const months = quarterMap[quarter.code] ?? [];
            const keepNames = ["Brand", ...months, "Total"];
            cols = base.filter((c) => keepNames.includes(c.name));
        }
        return [ROW_NUM_COL, ...cols.map((c) => ({ columnId: c.id, width: c.width ?? 120, resizable: true }))];
    }

    // --------------------------
    // Column resize: update local columns state and also workbook metadata
    // --------------------------
    const handleColumnResize = (ci: Id, width: number) => {
        setColumns((prev) => {
            const idx = prev.findIndex((c) => c.columnId === ci);
            if (idx === -1) return prev;
            const next = [...prev];
            next[idx] = { ...next[idx], width };
            // update workbook column width too
            setWorkbook((prevWb) => {
                const copy = deepClone(prevWb);
                const colObj = copy.sheets[activeSheet].columns.find((c) => c.id === ci);
                if (colObj) colObj.width = width as number;
                return copy;
            });
            return next;
        });
    };

    const handleChanges = (changes: CellChange[]) => {
        const textChanges = changes.filter((c): c is CellChange<TextCell> => c.newCell.type === "text");
        if (textChanges.length === 0) return;

        // we handle first change for edit/comment flow (you can adapt to multi-change)
        const first = textChanges[0];
        const oldValue = first.previousCell.text;
        const newValue = first.newCell.text;
        if (oldValue === newValue) return;

        // apply live to workbook for UX
        setWorkbook((prevWb) => {
            const wbCopy = deepClone(prevWb);
            const sheet = wbCopy.sheets[activeSheet];
            const rowIndex = sheet.rows.findIndex((rr) => rr.rowId === first.rowId);
            if (rowIndex === -1) return prevWb;
            (sheet.rows[rowIndex].cells as Record<string, ICell>)[first.columnId] = { type: "text", text: newValue };
            return wbCopy;
        });

        // keep pendingChange (so Save/Cancel can finalize or revert)
        setPendingChange(first);
        // prefill comment if present
        const existingComment = workbook.sheets[activeSheet].rows.find((r) => r.rowId === first.rowId)?.comments?.[first.columnId] ?? "";
        setCommentText(existingComment);
        setIsOpen(true);
    };

    // --------------------------
    // Save: finalize pendingChange -> push to history and attach comment/metadata
    // --------------------------
    const handleSave = () => {
        if (!pendingChange) return;

        const changeToSave = pendingChange;

        // apply modifiedBy/modifiedAt and optional comment
        setWorkbook((prev) => {
            const copy = deepClone(prev);
            const sheet = copy.sheets[activeSheet];
            const rowIndex = sheet.rows.findIndex((rr) => rr.rowId === changeToSave.rowId);
            if (rowIndex === -1) return prev;
            const targetRow = sheet.rows[rowIndex];
            const currentUser = user.displayName || "unknown";
            targetRow.cells[changeToSave.columnId] = {
                type: "text",
                text: changeToSave.newCell.text,
                modifiedBy: currentUser,
                modifiedAt: new Date().toISOString(),
            };
            if (commentText && commentText.trim()) {
                targetRow.comments = { ...(targetRow.comments || {}), [changeToSave.columnId]: commentText.trim() };
            }
            return copy;
        });

        // push into history (as single-entry array)
        setHistory((prev) => {
            const next = [...prev.slice(0, historyIndex + 1), [changeToSave]];
            setHistoryIndex(next.length - 1);
            return next;
        });

        // cleanup
        setPendingChange(null);
        setCommentText("");
        setIsOpen(false);
    };

    // --------------------------
    // Cancel: revert the pendingChange (use previousCell)
    // --------------------------
    const handleCancel = () => {
        if (!pendingChange) {
            setIsOpen(false);
            setCommentText("");
            return;
        }

        const changeToRevert = pendingChange;
        setWorkbook((prev) => {
            const copy = deepClone(prev);
            const sheet = copy.sheets[activeSheet];
            const rowIndex = sheet.rows.findIndex((rr) => rr.rowId === changeToRevert.rowId);
            if (rowIndex === -1) return prev;
            sheet.rows[rowIndex].cells[changeToRevert.columnId] = { type: "text", text: changeToRevert.previousCell.text };
            return copy;
        });

        setPendingChange(null);
        setCommentText("");
        setIsOpen(false);
    };

    // --------------------------
    // Undo / Redo
    // --------------------------
    const undo = () => {
        if (historyIndex < 0) return;
        const entry = history[historyIndex];
        // entry is an array of CellChange
        setWorkbook((prev) => {
            const copy = deepClone(prev);
            const sheet = copy.sheets[activeSheet];
            for (const ch of entry) {
                const rowIndex = sheet.rows.findIndex((r) => r.rowId === ch.rowId);
                if (rowIndex === -1) continue;
                sheet.rows[rowIndex].cells[ch.columnId] = {
                    type: "text",
                    text: ch.previousCell.text,
                };
            }
            return copy;
        });
        setHistoryIndex((i) => i - 1);
    };

    const redo = () => {
        if (historyIndex + 1 >= history.length) return;
        const entry = history[historyIndex + 1];
        setWorkbook((prev) => {
            const copy = deepClone(prev);
            const sheet = copy.sheets[activeSheet];
            for (const ch of entry) {
                const rowIndex = sheet.rows.findIndex((r) => r.rowId === ch.rowId);
                if (rowIndex === -1) continue;
                sheet.rows[rowIndex].cells[ch.columnId] = {
                    type: "text",
                    text: ch.newCell.text,
                };
            }
            return copy;
        });
        setHistoryIndex((i) => i + 1);
    };

    // --------------------------
    // Context menu: Add/Edit comment, Change color
    // --------------------------
    const simpleHandleContextMenu = (
        selectedRowIds: Id[],
        selectedColIds: Id[],
        selectionMode: SelectionMode,
        menuOptions: MenuOption[],
        selectedRanges: CellLocation[][]
    ): MenuOption[] => {
        if (selectionMode === "range" && selectedRanges.length === 1 && selectedRanges[0].length === 1) {
            const { rowId, columnId } = selectedRanges[0][0];

            // skip row-number header row id "row-1"
            if (typeof rowId === "string" && rowId !== "row-1") {
                // ensure column exists
                const colIndex = columns.findIndex((c) => c.columnId === columnId);
                if (colIndex >= 0) {
                    menuOptions = [
                        ...menuOptions,
                        {
                            id: "addComment",
                            label: "Add/Edit Comment",
                            handler: () => {
                                // create pending change with previous/new equal (so Save will push)
                                const sheet = workbook.sheets[activeSheet];
                                const row = sheet.rows.find((r) => r.rowId === rowId);
                                const prevText = row?.cells[columnId]?.text ?? "";
                                const change: CellChange<CommentTextCell> = {
                                    rowId,
                                    type: "text",
                                    columnId,
                                    previousCell: { type: "text", text: prevText },
                                    newCell: { type: "text", text: prevText },
                                };
                                setPendingChange(change);
                                const existingComment = row?.comments?.[columnId] ?? "";
                                setCommentText(existingComment);
                                setIsOpen(true);
                            },
                        },
                        {
                            id: "changeColor",
                            label: "Change Cell Color",
                            handler: () => {
                                setColorTarget({ type: "cell", rowId: String(rowId), colId: String(columnId) });
                                const row = workbook.sheets[activeSheet].rows.find((r) => r.rowId === String(rowId));
                                const current = row?.cells?.[columnId]?.color ?? "#ffffff";
                                setSelectedColor(current);
                                setColorPickerVisible(true);
                            },
                        },
                    ];
                }
            }
        }
        if (selectionMode === "row") {
            menuOptions.push({
                id: "colorRow",
                label: "Set Row Color",
                handler: () => {
                    const row = workbook.sheets[activeSheet].rows.find(r => r.rowId === selectedRowIds[0]);
                    if (row) {
                        setColorTarget({ type: "row", rowId: row.rowId });
                        setColorPickerVisible(true);
                    }
                }
            });
        }

        if (selectionMode === "column") {
            menuOptions.push({
                id: "colorColumn",
                label: "Set Column Color",
                handler: () => {
                    const colId = selectedColIds[0];
                    const col = workbook.sheets[activeSheet].columns.find(c => c.id === colId);
                    if (col) {
                        setColorTarget({ type: "column", colId: col.id });
                        setColorPickerVisible(true);
                    }
                }
            });
        }

        return menuOptions;
    }

    // --------------------------
    // Apply color
    // --------------------------
    const applyColor = () => {
        if (!colorTarget) return;

        setWorkbook((prev) => {
            const copy = deepClone(prev);
            if (colorTarget?.type === "row") {
                console.log("row", selectedColor);
                
                const row = copy.sheets[activeSheet].rows.find(r => r.rowId === colorTarget.rowId);
                if (row) row.rowColor = selectedColor;
            }

            if (colorTarget?.type === "column") {
                console.log("col", selectedColor);
                const col = copy.sheets[activeSheet].columns.find(c => c.id === colorTarget.colId);
                if (col) col.colColor = selectedColor;
            }

            if (colorTarget?.type === "cell") {
                console.log("cell", selectedColor);
                const row = copy.sheets[activeSheet].rows.find(
                    (r) => r.rowId === String(colorTarget.rowId)
                );
                if (!row) return prev;

                const cell = colorTarget?.colId ? row.cells[colorTarget.colId] : undefined;
                if (!cell) {
                    if (colorTarget?.colId) {
                        row.cells[colorTarget.colId] = { type: "text", text: "", color: selectedColor };
                    }
                } else {
                    cell.color = selectedColor;
                }
            }
            return copy;
        });

        setColorPickerVisible(false);
        setColorTarget(null);
    };


    // --------------------------
    // Export to Excel
    // --------------------------
    const exportSheetToExcel = () => {
        const sheet = workbook.sheets[activeSheet];
        const data = sheet.rows.map((r) => {
            const obj: Record<string, string> = {};
            for (const col of sheet.columns) {
                obj[col.name] = r.cells[col.id]?.text ?? "";
            }
            return obj;
        });
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, sheet.name || activeSheet);
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([buf], { type: "application/octet-stream" }), `${sheet.name || activeSheet}.xlsx`);
    };

    // keyboard shortcuts for undo/redo
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "z") {
                e.preventDefault();
                undo();
            } else if ((e.ctrlKey || e.metaKey) && e.key === "y") {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [history, historyIndex, workbook, activeSheet]);

    const Sheets = Object.keys(workbook.sheets);

    return (
        <div className="flex flex-col relative" style={{ height: "100%" }}>
            <div className="p-4">
                <div className="flex items-center gap-4 mb-4">
                    {/* <InputText
                        value={commentText}
                        placeholder="Comment (used when saving after edit)"
                        onChange={(e) => setCommentText((e.target as HTMLInputElement).value)}
                        className="w-96"
                    /> */}
                    <Dropdown
                        value={recordFilter}
                        options={dateRageFilter}
                        optionLabel="name"
                        onChange={(e) => setRecordFilter(e.value)}
                        placeholder="Select Quarter"
                        className="w-40"
                    />
                    <Button onClick={() => exportSheetToExcel()} label="Export" />
                </div>

                <ReactGrid
                    rows={rows}
                    columns={columns}
                    onCellsChanged={handleChanges}
                    onColumnResized={handleColumnResize}
                    onContextMenu={simpleHandleContextMenu}
                    customCellTemplates={{ text: new CommentCellTemplate() }}
                    stickyTopRows={1}
                    enableRangeSelection
                    enableRowSelection
                    enableColumnSelection
                />
            </div>

            <div className="border-t bg-white shadow-md sticky bottom-0">
                <TabView
                    activeIndex={Sheets.indexOf(activeSheet)}
                    onTabChange={(e) => setActiveSheet(Sheets[e.index] as SheetKey)}
                >
                    {Sheets.map((k) => (
                        <TabPanel key={k} header={workbook.sheets[k].name || k}></TabPanel>
                    ))}
                </TabView>
            </div>

            {colorPickerVisible && colorTarget && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                    <div className="bg-white p-4 rounded shadow-md space-y-4 w-fit">
                        <h3 className="text-lg font-semibold">Pick a Cell Color</h3>
                        <ChromePicker
                            color={selectedColor}
                            onChange={(color) => setSelectedColor(color.hex)}
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded"
                                onClick={() => {
                                    setColorPickerVisible(false);
                                    setColorTarget(null);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-blue-600 text-white rounded"
                                onClick={() => applyColor()}
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <CommentDialog
                visible={isOpen}
                onHide={() => {
                    setIsOpen(false);
                }}
                pendingChange={pendingChange}
                comment={commentText}
                setComment={setCommentText}
                handleSave={handleSave}
                handleCancel={handleCancel}
            />
        </div>
    );
}

export default DocumentTable;

// type SheetKey = keyof typeof records.sheets;

// const ROW_NUM_COL: Column = { columnId: "__rowNumber", width: 50, resizable: false };

// const quarterMap: Record<string, string[]> = {
//     Q1: ["Jan", "Feb", "Mar"],
//     Q2: ["Apr", "May", "Jun"],
//     Q3: ["Jul", "Aug", "Sep"],
//     Q4: ["Oct", "Nov", "Dec"],
// };

// const getColumns = (sheetKey: SheetKey): Column[] => [
//     ROW_NUM_COL,
//     ...records.sheets[sheetKey].columns.map((col) => ({
//         columnId: col.id,
//         width: col.width,
//         resizable: true,
//     }))
// ]



// const makeCommentCell = (text: string, comment?: string, modifiedBy?: string, modifiedAt?: string, color?: string): CommentTextCell => {
//     let tooltip = "";
//     if (comment) tooltip += `Comment: ${comment}\n`;
//     if (modifiedBy && modifiedAt) {
//         tooltip += `Last modified by ${modifiedBy} at ${new Date(modifiedAt).toLocaleString()}`;
//     }

//     return {
//         type: "text",
//         text,
//         comment: tooltip || undefined,
//         color,
//     };
// }

// const getRows = (sheetKey: SheetKey, visibleColumns: Column[]): Row[] =>
//     records.sheets[sheetKey].rows.map((r, rowIndex) => ({
//         rowId: r.rowId,
//         cells: [
//             { type: "header", text: String(rowIndex + 1) } as HeaderCell,

//             ...visibleColumns
//                 .filter((c) => c.columnId !== "__rowNumber") // skip row number column
//                 .map((col) => {
//                     const cell = r.cells[col.columnId as keyof typeof r.cells];

//                     if (!cell) {
//                         // no data for this column → return empty text cell
//                         return makeCommentCell("");
//                     }

//                     if (cell.type === "header") {
//                         return { type: "header", text: cell.text } as HeaderCell;
//                     }

//                     return makeCommentCell(
//                         cell.text,
//                         (r.comments as Record<string, string>)?.[col.columnId],
//                         (cell as Cell).modifiedBy,
//                         (cell as Cell).modifiedAt,
//                         (cell as Cell).color) as CommentTextCell;
//                 }),
//         ],
//     }));

// const dateRageFilter: IFilterByDateRangeOptions[] = [
//     { name: "All", code: "ALL" },
//     { name: "1 Quarter", code: "Q1" },
//     { name: "2 Quarter", code: "Q2" },
//     { name: "3 Quarter", code: "Q3" },
//     { name: "4 Quarter", code: "Q4" },
// ];


// const DocumentTable: FC<IDocmentTableProps> = ({ user }) => {
//     const [activeSheet, setActiveSheet] = useState<SheetKey>("sheet1");
//     const [columns, setColumns] = useState<Column[]>(getColumns("sheet1"));
//     const [rows, setRows] = useState<Row[]>(getRows("sheet1", columns));
//     const [searchTerm, setSearchTerm] = useState("");
//     const [isOpen, setIsOpen] = useState<boolean>(false);
//     const [comment, setComment] = useState("");
//     const [pendingChange, setPendingChange] = useState<CellChange<CommentTextCell> | null>(null);
//     const [cellChangesIndex, setCellChangesIndex] = useState(() => -1);
//     const [cellChanges, setCellChanges] = useState<CellChange<CommentTextCell>[][]>(() => []);
//     const [recordFilter, setRecordFilter] = useState<IFilterByDateRangeOptions>({
//         name: "All",
//         code: "ALL",
//     });
//     const [colorPickerVisible, setColorPickerVisible] = useState(false);
//     const [colorTarget, setColorTarget] = useState<{ rowId: Id; colId: Id } | null>(null);[[[]]]
//     const [selectedColor, setSelectedColor] = useState<string>("");

//     // ------------------------------
//     // Column Resize
//     // ------------------------------
//     const handleColumnResize = (ci: Id, width: number) => {
//         setColumns((prevColumns) => {
//             const columnIndex = prevColumns.findIndex((el) => el.columnId === ci);
//             const resizedColumn = prevColumns[columnIndex];
//             const updatedColumn = { ...resizedColumn, width };
//             prevColumns[columnIndex] = updatedColumn;
//             return [...prevColumns];
//         });
//     };

//     // ------------------------------
//     // Context Menu
//     // ------------------------------
//     const simpleHandleContextMenu = (
//         selectedRowIds: Id[],
//         selectedColIds: Id[],
//         selectionMode: SelectionMode,
//         menuOptions: MenuOption[],
//         selectedRanges: CellLocation[][]
//     ): MenuOption[] => {
//         if (
//             selectionMode === "range" &&
//             selectedRanges.length === 1 &&
//             typeof selectedRanges[0][0].rowId === "string"
//         ) {
//             const rowId = selectedRanges[0][0].rowId as string;
//             const colId = selectedRanges[0][0].columnId;

//             const colIndex = columns.findIndex((c) => c.columnId === colId);

//             if (colIndex >= 0) {
//                 menuOptions = [
//                     ...menuOptions,
//                     {
//                         id: "addComment",
//                         label: "Add/Edit Comment",
//                         handler: () => {
//                             const row = rows.find((r) => r.rowId === rowId);
//                             const cell = row?.cells[colIndex] as CommentTextCell | undefined;

//                             setPendingChange({
//                                 rowId,
//                                 type: "text",
//                                 columnId: colId,
//                                 previousCell: { type: "text", text: cell?.text ?? "", color: (cell as CommentTextCell)?.color ?? "" },
//                                 newCell: { type: "text", text: cell?.text ?? "", color: (cell as CommentTextCell)?.color ?? "" },
//                             });

//                             const existingComment =
//                                 ((records.sheets[activeSheet].rows.find((r) => r.rowId === rowId)?.comments as Record<string, string>) || {})[colId] ?? "";
//                             setComment(String(existingComment));

//                             setIsOpen(true);
//                         },
//                     },
//                     {
//                         id: "changeColor",
//                         label: "Change Cell Color",
//                         handler: () => {
//                             const row = rows.find((r) => r.rowId === rowId);
//                             const cell = row?.cells[colIndex] as CommentTextCell | undefined;

//                             if (row && cell) {
//                                 setSelectedColor(cell?.color || "#ffffff");
//                                 setColorTarget({ rowId, colId });
//                                 setColorPickerVisible(true);
//                                 // const newColor = prompt("Enter color (e.g., red, #ff0000, rgb(0,255,0))", cell?.color || "");
//                                 // if (newColor) {
//                                 //     (records.sheets[activeSheet].rows.find((r) => r.rowId === rowId)?.cells as Record<string, CommentTextCell>)[colId].color = newColor;
//                                 // }
//                             }
//                         },
//                     }
//                 ];
//             }
//         }
//         return menuOptions;
//     };

//     // ------------------------------
//     // Handle Cell Changes (Track history for undo/redo)
//     // ------------------------------
//     const handleChanges = (changes: CellChange[]) => {
//         const textCellChanges = changes.filter(
//             (change): change is CellChange<CommentTextCell> => change.newCell.type === "text"
//         );

//         if (textCellChanges.length === 0) return;

//         const firstChange = textCellChanges[0];
//         const oldValue = firstChange.previousCell.text;
//         const newValue = firstChange.newCell.text;

//         if (oldValue !== newValue) {
//             setPendingChange(firstChange);

//             // update records JSON
//             const row = records.sheets[activeSheet].rows.find((r) => r.rowId === firstChange.rowId);
//             if (row) {
//                 (row.cells as Record<string, Cell>)[firstChange.columnId] = { type: "text", text: newValue };
//             }

//             // ✅ Push change to history
//             setCellChanges((prev) => {
//                 const newHistory = [...prev.slice(0, cellChangesIndex + 1), textCellChanges];
//                 return newHistory;
//             });
//             setCellChangesIndex((prev) => prev + 1);

//             setIsOpen(true);
//         }
//     };

//     // ------------------------------
//     // Undo/Redo Helpers
//     // ------------------------------
//     const applyNewValue = (
//         changes: CellChange<CommentTextCell>[],
//         usePrevious = false
//     ) => {
//         changes.forEach((change) => {
//             const row = records.sheets[activeSheet].rows.find((r) => r.rowId === change.rowId);
//             if (row) {
//                 const currentUser = user.displayName;

//                 const newText = usePrevious ? change.previousCell.text : change.newCell.text;
//                 (row.cells as Record<string, Cell>)[change.columnId] = {
//                     type: "text",
//                     text: newText,
//                     modifiedBy: usePrevious ? (row.cells as Record<string, Cell>)[change.columnId].modifiedBy : currentUser,
//                     modifiedAt: usePrevious
//                         ? (row.cells as Record<string, Cell>)[change.columnId].modifiedAt
//                         : new Date().toISOString(),
//                 };
//                 if (comment.trim()) {
//                     row.comments = {
//                         ...(row.comments || {}),
//                         [change.columnId]: comment,
//                     };
//                 }
//             }
//         });
//     };

//     const handleUndoChanges = () => {
//         if (cellChangesIndex >= 0) {
//             const changes = cellChanges[cellChangesIndex];
//             applyNewValue(changes, true); // revert to previous
//             setCellChangesIndex((prev) => prev - 1);
//         }
//     };

//     const handleRedoChanges = () => {
//         if (cellChangesIndex + 1 < cellChanges.length) {
//             const changes = cellChanges[cellChangesIndex + 1];
//             applyNewValue(changes, false); // apply new
//             setCellChangesIndex((prev) => prev + 1);
//         }
//     };

//     // ------------------------------
//     // Save & Cancel Handlers
//     // ------------------------------
//     const handleSave = () => {
//         if (!pendingChange) return;

//         // apply the new value + comment
//         applyNewValue([pendingChange], false);

//         // push change into history
//         setCellChanges((prev) => {
//             const newHistory = [...prev.slice(0, cellChangesIndex + 1), [pendingChange]];
//             return newHistory;
//         });
//         setCellChangesIndex((prev) => prev + 1);
//         cleanUpFun();
//     };

//     const handleCancel = () => {
//         if (pendingChange) {
//             applyNewValue([pendingChange], true);
//         }
//         cleanUpFun();
//     };

//     const cleanUpFun = () => {
//         setPendingChange(null);
//         setComment("");
//         setIsOpen(false);
//     }

//     // ------------------------------
//     // Export to Excel
//     // ------------------------------
//     const exportSheetToExcel = () => {
//         const data = records.sheets[activeSheet].rows.map((row) => {
//             const obj: Record<string, string> = {};
//             for (const col of records.sheets[activeSheet].columns) {
//                 obj[col.name] = row.cells[col.id as keyof typeof row.cells].text;
//             }
//             // if (row.comments) {
//             //     obj["Comments"] = Object.entries(row.comments)
//             //         .map(([key, val]) => `${key}: ${val}`)
//             //         .join("; ");
//             // }
//             return obj;
//         });

//         const worksheet = XLSX.utils.json_to_sheet(data);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
//         const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
//         const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
//         saveAs(blob, `${records.sheets[activeSheet].name}.xlsx`);
//     };

//     const getFilteredColumns = (sheetKey: SheetKey, quarter: IFilterByDateRangeOptions): Column[] => {
//         const base = records.sheets[sheetKey].columns;

//         let cols = base;

//         if (quarter.code !== "ALL") {
//             const months = quarterMap[quarter.code] ?? [];
//             const keepNames = ["Brand", ...months, "Total"]; // keep Brand + months + Total
//             cols = base.filter((c) => keepNames.includes(c.name));
//         }
//         return [
//             ROW_NUM_COL,
//             ...cols.map((col) => ({
//                 columnId: col.id,
//                 width: col.width ?? 120, // safe fallback
//                 resizable: true,
//             })),
//         ];
//     };

//     // useEffect(() => {
//     //     setColumns(getFilteredColumns(activeSheet, recordFilter));
//     // }, [activeSheet, recordFilter]);
//     useEffect(() => {
//         const filteredCols = getFilteredColumns(activeSheet, recordFilter);
//         setColumns(filteredCols);
//         setRows(getRows(activeSheet, filteredCols));
//     }, [activeSheet, recordFilter]);

//     const Sheets = Object.keys(records.sheets);

//     return (
//         <div
//             className="flex flex-col relative"
//             onKeyDown={(e) => {
//                 if (e.ctrlKey || e.metaKey) {
//                     switch (e.key) {
//                         case "z":
//                             e.preventDefault();
//                             handleUndoChanges();
//                             return;
//                         case "y":
//                             e.preventDefault();
//                             handleRedoChanges();
//                             return;
//                     }
//                 }
//             }}
//         >
//             <div className="p-6">
//                 <div className="flex flex-col gap-4 mb-4 w-full">
//                     <div className="flex gap-4">
//                         <InputText
//                             type="text"
//                             placeholder="Search..."
//                             className="border p-2 rounded w-100"
//                             value={searchTerm}
//                             onChange={(e) => setSearchTerm(e.target.value)}
//                         />
//                         <Dropdown
//                             value={recordFilter}
//                             onChange={(e) => setRecordFilter(e.value)}
//                             options={dateRageFilter}
//                             optionLabel="name"
//                             placeholder="Select a Date"
//                             className="w-100"
//                         />
//                         <Button
//                             onClick={() => exportSheetToExcel()}
//                             className="px-4 py-2 bg-blue-600 text-white rounded-lg"
//                         >
//                             Export as Excel
//                         </Button>
//                     </div>

//                     <ReactGrid
//                         rows={rows}
//                         columns={columns}
//                         onCellsChanged={handleChanges}
//                         onColumnResized={handleColumnResize}
//                         onContextMenu={simpleHandleContextMenu}
//                         customCellTemplates={{ text: new CommentCellTemplate() }}
//                         stickyTopRows={1}
//                         enableRowSelection
//                         enableColumnSelection
//                         enableFillHandle
//                         enableGroupIdRender
//                         enableRangeSelection
//                     />
//                     <CommentDialog
//                         visible={isOpen}
//                         onHide={() => setIsOpen(false)}
//                         pendingChange={pendingChange}
//                         comment={comment}
//                         setComment={setComment}
//                         handleSave={handleSave}
//                         handleCancel={handleCancel}
//                     />
//                 </div>
//             </div>
//             <div className="border-t bg-white shadow-md sticky bottom-6">
//                 <TabView
//                     activeIndex={Sheets.indexOf(activeSheet)}
//                     onTabChange={(e) => setActiveSheet(Sheets[e.index] as SheetKey)}
//                     className="excel-tabs"
//                 >
//                     {Sheets.map((sheetName, idx) => (
//                         <TabPanel key={idx} header={sheetName}></TabPanel>
//                     ))}
//                 </TabView>
//             </div>
//             {colorPickerVisible && colorTarget && (
//                 <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
//                     <div className="bg-white p-4 rounded shadow-md space-y-4">
//                         <h3 className="text-lg font-semibold">Pick a Cell Color</h3>
//                         <ChromePicker
//                             color={selectedColor}
//                             onChange={(color) => setSelectedColor(color.hex)}
//                         />

//                         <div className="flex justify-end gap-2">
//                             <button
//                                 className="px-4 py-2 bg-gray-300 rounded"
//                                 onClick={() => {
//                                     setColorPickerVisible(false);
//                                     setColorTarget(null);
//                                 }}
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 className="px-4 py-2 bg-blue-600 text-white rounded"
//                                 onClick={() => {
//                                     if (colorTarget) {
//                                         const row = records.sheets[activeSheet].rows.find(
//                                             (r) => String(r.rowId) === String(colorTarget.rowId)
//                                         );
//                                         if (row) {
//                                             (row.cells as Record<string, CommentTextCell>)[
//                                                 String(colorTarget.colId)
//                                             ].color = selectedColor;
//                                         }
//                                     }
//                                     setColorPickerVisible(false);
//                                     setColorTarget(null);
//                                 }}
//                             >
//                                 Apply
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     )
// }

// export default DocumentTable;