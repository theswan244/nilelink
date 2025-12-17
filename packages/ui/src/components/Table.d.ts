import React from 'react';
interface TableColumn<T> {
    key: keyof T | string;
    header: string;
    render?: (value: unknown, row: T) => React.ReactNode;
}
interface TableProps<T> {
    columns: TableColumn<T>[];
    data: T[];
    className?: string;
    onRowClick?: (row: T) => void;
}
export declare function Table<T extends Record<string, unknown>>({ columns, data, className, onRowClick, }: TableProps<T>): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=Table.d.ts.map