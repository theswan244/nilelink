"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorBoundary = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
class ErrorBoundary extends react_1.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return ((0, jsx_runtime_1.jsx)("div", { className: "min-h-screen flex items-center justify-center bg-gray-50", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-md w-full bg-white shadow-lg rounded-lg p-6", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-xl font-bold text-red-600 mb-4", children: "Something went wrong" }), (0, jsx_runtime_1.jsx)("p", { className: "text-gray-600 mb-4", children: this.state.error?.message || 'An unexpected error occurred' }), (0, jsx_runtime_1.jsx)("button", { onClick: () => this.setState({ hasError: false, error: undefined }), className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700", children: "Try again" })] }) }));
        }
        return this.props.children;
    }
}
exports.ErrorBoundary = ErrorBoundary;
//# sourceMappingURL=ErrorBoundary.js.map