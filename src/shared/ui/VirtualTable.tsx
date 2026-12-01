import { useRef } from "react";
import type { ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Button } from "innovations-ui-kit";
import type { SortState, TableColumn } from "innovations-ui-kit";
import "./VirtualTable.css";

export type VirtualColumn<T> = TableColumn<T> & { width?: string };

type VirtualTableProps<T> = {
    caption: string;
    columns: VirtualColumn<T>[];
    rows: T[];
    getRowId: (row: T) => string;
    sort?: SortState | null;
    onSortChange?: (sort: SortState | null) => void;
    emptyMessage?: ReactNode;
    maxHeight?: number;
    rowHeight?: number;
};

export function VirtualTable<T>({
    caption,
    columns,
    rows,
    getRowId,
    sort,
    onSortChange,
    emptyMessage,
    maxHeight = 600,
    rowHeight = 48,
}: VirtualTableProps<T>) {
    const scrollRef = useRef<HTMLDivElement>(null);
    // eslint-disable-next-line react-hooks/incompatible-library -- accepted: React Compiler skips this component
    const virtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => rowHeight,
        overscan: 5,
    });
    const grid = { gridTemplateColumns: columns.map((column) => column.width ?? "minmax(0, 1fr)").join(" ") };

    const toggleSort = (key: string) =>
        onSortChange?.({ key, direction: sort?.key === key && sort.direction === "asc" ? "desc" : "asc" });

    return (
        <div role="table" aria-label={caption} aria-rowcount={rows.length + 1} className="vt">
            <div ref={scrollRef} className="vt__scroll" style={{ maxHeight }}>
                <div role="rowgroup" className="vt__head">
                    <div role="row" aria-rowindex={1} className="vt__row" style={{ ...grid, height: rowHeight }}>
                        {columns.map((column) => (
                            <div
                                key={column.key}
                                role="columnheader"
                                className="vt__cell"
                                aria-sort={
                                    sort?.key === column.key
                                        ? sort.direction === "asc"
                                            ? "ascending"
                                            : "descending"
                                        : undefined
                                }
                            >
                                {column.sortValue ? (
                                    <Button variant="ghost" size="sm" onClick={() => toggleSort(column.key)}>
                                        {column.header}
                                    </Button>
                                ) : (
                                    column.header
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div role="rowgroup" className="vt__body" style={{ height: virtualizer.getTotalSize() }}>
                    {virtualizer.getVirtualItems().map((item) => {
                        const row = rows[item.index];
                        return (
                            <div
                                key={getRowId(row)}
                                role="row"
                                aria-rowindex={item.index + 2}
                                className="vt__row vt__row--body"
                                style={{ ...grid, height: item.size, transform: `translateY(${item.start}px)` }}
                            >
                                {columns.map((column) => (
                                    <div key={column.key} role="cell" className="vt__cell">
                                        {column.cell(row)}
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>

                {rows.length === 0 && <p className="vt__empty">{emptyMessage}</p>}
            </div>
        </div>
    );
}
