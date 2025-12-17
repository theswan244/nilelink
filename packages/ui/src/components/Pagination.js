"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pagination = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Pagination = ({ currentPage, totalPages, onPageChange, className = '', }) => {
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        }
        else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
            else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pages.push(i);
                }
            }
            else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
        }
        return pages;
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: `flex items-center justify-between ${className}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center space-x-2", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => onPageChange(currentPage - 1), disabled: currentPage === 1, className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Previous" }), (0, jsx_runtime_1.jsx)("div", { className: "flex space-x-1", children: getPageNumbers().map((page, index) => ((0, jsx_runtime_1.jsx)("button", { onClick: () => typeof page === 'number' && onPageChange(page), disabled: page === '...', className: `px-3 py-2 border rounded-md text-sm font-medium ${page === currentPage
                                ? 'bg-blue-600 text-white border-blue-600'
                                : page === '...'
                                    ? 'border-transparent cursor-default'
                                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'} disabled:cursor-default`, children: page }, index))) }), (0, jsx_runtime_1.jsx)("button", { onClick: () => onPageChange(currentPage + 1), disabled: currentPage === totalPages, className: "px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed", children: "Next" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "text-sm text-gray-700", children: ["Page ", currentPage, " of ", totalPages] })] }));
};
exports.Pagination = Pagination;
//# sourceMappingURL=Pagination.js.map