export interface AuthToken {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    tokenType: 'Bearer';
}
export interface AuthUser {
    id: string;
    email: string;
    name: string;
    role: string;
    tenantId: string;
    permissions: string[];
}
export interface AuthRequest {
    email: string;
    password: string;
    tenantId?: string;
}
export interface AuthResponse {
    user: AuthUser;
    token: AuthToken;
}
export interface JWTPayload {
    userId: string;
    email: string;
    role: string;
    tenantId: string;
    permissions: string[];
    iat: number;
    exp: number;
}
//# sourceMappingURL=index.d.ts.map