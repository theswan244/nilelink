"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Avatar = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Avatar = ({ src, alt, name, size = 'md', className = '', }) => {
    const sizeStyles = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
        xl: 'w-16 h-16 text-lg',
    };
    const getInitials = (name) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };
    return ((0, jsx_runtime_1.jsx)("div", { className: `${sizeStyles[size]} rounded-full bg-gray-200 flex items-center justify-center overflow-hidden ${className}`, children: src ? ((0, jsx_runtime_1.jsx)("img", { src: src, alt: alt || name, className: "w-full h-full object-cover" })) : ((0, jsx_runtime_1.jsx)("span", { className: "text-gray-600 font-medium", children: name ? getInitials(name) : '?' })) }));
};
exports.Avatar = Avatar;
//# sourceMappingURL=Avatar.js.map