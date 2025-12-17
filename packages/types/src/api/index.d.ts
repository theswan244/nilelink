export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ApiMeta;
}
export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}
export interface ApiMeta {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    meta: Required<ApiMeta>;
}
export interface PaginationParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface FilterParams {
    [key: string]: unknown;
}
export interface QueryParams extends PaginationParams, FilterParams {
}
//# sourceMappingURL=index.d.ts.map