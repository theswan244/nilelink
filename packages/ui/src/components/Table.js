"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Table = Table;
const jsx_runtime_1 = require("react/jsx-runtime");
function Table({ columns, data, className = '', onRowClick, }) {
    return ((0, jsx_runtime_1.jsx)("div", { className: `overflow-x-auto ${className}`, children: (0, jsx_runtime_1.jsxs)("table", { className: "min-w-full divide-y divide-gray-200", children: [(0, jsx_runtime_1.jsx)("thead", { className: "bg-gray-50", children: (0, jsx_runtime_1.jsx)("tr", { children: columns.map((column) => ((0, jsx_runtime_1.jsx)("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: column.header }, String(column.key)))) }) }), (0, jsx_runtime_1.jsx)("tbody", { className: "bg-white divide-y divide-gray-200", children: data.map((row, rowIndex) => ((0, jsx_runtime_1.jsx)("tr", { onClick: () => onRowClick?.(row), className: onRowClick ? 'cursor-pointer hover:bg-gray-50' : '', children: columns.map((column) => {
                            const value = row[column.key];
                            return ((0, jsx_runtime_1.jsx)("td", { className: "px-6 py-4 whitespace-nowrap text-sm text-gray-900", children: column.render ? column.render(value, row) : String(value ?? '') }, String(column.key)));
                        }) }, rowIndex))) })] }) }));
}
//# sourceMappingURL=Table.js.map