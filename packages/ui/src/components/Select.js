"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Select = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Select = ({ label, options, helperText, error, fullWidth = false, className = '', ...props }) => {
    const baseStyles = 'block px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2';
    const errorStyles = error
        ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
    const widthStyles = fullWidth ? 'w-full' : '';
    return ((0, jsx_runtime_1.jsxs)("div", { className: fullWidth ? 'w-full' : '', children: [label && ((0, jsx_runtime_1.jsx)("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: label })), (0, jsx_runtime_1.jsx)("select", { className: `${baseStyles} ${errorStyles} ${widthStyles} ${className}`, ...props, children: options.map((option) => ((0, jsx_runtime_1.jsx)("option", { value: option.value, children: option.label }, option.value))) }), error && ((0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-sm text-red-600", children: error })), helperText && !error && ((0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-sm text-gray-500", children: helperText }))] }));
};
exports.Select = Select;
//# sourceMappingURL=Select.js.map