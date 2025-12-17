"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabase = getDatabase;
exports.closeDatabase = closeDatabase;
exports.setTenantContext = setTenantContext;
const postgres_1 = __importDefault(require("postgres"));
const config_1 = require("@nilelink/config");
let sql = null;
function getDatabase() {
    if (!sql) {
        sql = (0, postgres_1.default)(config_1.config.database.url, {
            max: config_1.config.database.poolSize || 10,
            idle_timeout: 20,
            connect_timeout: 10,
        });
    }
    return sql;
}
async function closeDatabase() {
    if (sql) {
        await sql.end();
        sql = null;
    }
}
// Helper to set context for multi-tenancy
function setTenantContext(tenantId, userId) {
    const db = getDatabase();
    // This would be used in queries to automatically filter by tenant
    // Implementation depends on your multi-tenant strategy
    return db;
}
//# sourceMappingURL=client.js.map