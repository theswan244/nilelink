"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Input = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Input = ({ label, error, helperText, className = '', id, ...props }) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    return ((0, jsx_runtime_1.jsxs)("div", { className: "w-full", children: [label && ((0, jsx_runtime_1.jsx)("label", { htmlFor: inputId, className: "block text-sm font-medium text-gray-700 mb-1", children: label })), (0, jsx_runtime_1.jsx)("input", { id: inputId, className: `
          w-full px-3 py-2 border rounded-lg shadow-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${className}
        `, ...props }), error && ((0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-sm text-red-600", children: error })), helperText && !error && ((0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-sm text-gray-500", children: helperText }))] }));
};
exports.Input = Input;
//# sourceMappingURL=Input.js.map