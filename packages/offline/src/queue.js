"use strict";
// Priority queue for offline operations
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityQueue = void 0;
class PriorityQueue {
    items = [];
    enqueue(item) {
        this.items.push(item);
        this.items.sort((a, b) => b.priority - a.priority);
    }
    dequeue() {
        return this.items.shift();
    }
    peek() {
        return this.items[0];
    }
    isEmpty() {
        return this.items.length === 0;
    }
    size() {
        return this.items.length;
    }
    clear() {
        this.items = [];
    }
}
exports.PriorityQueue = PriorityQueue;
//# sourceMappingURL=queue.js.map