"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Card = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Card = ({ children, title, className = '', onClick, }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `bg-white rounded-lg shadow-md p-6 ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''} ${className}`, onClick: onClick, children: [title && ((0, jsx_runtime_1.jsx)("h3", { className: "text-lg font-semibold text-gray-900 mb-4", children: title })), children] }));
};
exports.Card = Card;
//# sourceMappingURL=Card.js.map