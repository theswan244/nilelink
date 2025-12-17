import type { User as UserType } from '@nilelink/types';
import { getDatabase } from '@nilelink/db';

export class UserModel {
  static async create(data: {
    tenantId: string;
    email: string;
    passwordHash: string;
    name: string;
    role: string;
    permissions?: unknown[];
    metadata?: Record<string, unknown>;
  }): Promise<UserType> {
    const db = getDatabase();
    const params: any = [
      data.tenantId,
      data.email,
      data.passwordHash,
      data.name,
      data.role,
      JSON.stringify((data.permissions as any[]) || []),
      JSON.stringify(data.metadata || {}),
    ];
    const result = await (db.unsafe as any)(`
      INSERT INTO users (tenant_id, email, password_hash, name, role, permissions, metadata)
      VALUES ($1::uuid, $2, $3, $4, $5, $6::jsonb, $7::jsonb)
      RETURNING *
    `, params);
    const [user] = result;
    return this.mapToUser(user);
  }

  static async findByEmail(tenantId: string, email: string): Promise<UserType | null> {
    const db = getDatabase();
    const [user] = await db`
      SELECT * FROM users
      WHERE tenant_id = ${tenantId} AND email = ${email} AND deleted_at IS NULL
    `;
    return user ? this.mapToUser(user) : null;
  }

  static async findById(id: string): Promise<UserType | null> {
    const db = getDatabase();
    const [user] = await db`
      SELECT * FROM users
      WHERE id = ${id} AND deleted_at IS NULL
    `;
    return user ? this.mapToUser(user) : null;
  }

  static async update(id: string, data: Partial<UserType>): Promise<UserType> {
    const db = getDatabase();
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.role !== undefined) {
      updates.push(`role = $${paramIndex++}`);
      values.push(data.role);
    }
    if (data.permissions !== undefined) {
      updates.push(`permissions = $${paramIndex++}`);
      values.push(JSON.stringify(data.permissions));
    }
    if (data.metadata !== undefined) {
      updates.push(`metadata = $${paramIndex++}`);
      values.push(JSON.stringify(data.metadata));
    }

    if (updates.length === 0) {
      return (await this.findById(id))!;
    }

    values.push(id);
    const result = await (db.unsafe as any)(`
      UPDATE users
      SET ${updates.join(', ')}, updated_at = NOW()
      WHERE id = $${paramIndex}
      RETURNING *
    `, values);
    const [user] = result;

    return this.mapToUser(user);
  }

  static async updatePassword(id: string, passwordHash: string): Promise<void> {
    const db = getDatabase();
    await db`
      UPDATE users
      SET password_hash = ${passwordHash}, updated_at = NOW()
      WHERE id = ${id}
    `;
  }

  static async verifyEmail(id: string): Promise<void> {
    const db = getDatabase();
    await db`
      UPDATE users
      SET verified = true, updated_at = NOW()
      WHERE id = ${id}
    `;
  }

  private static mapToUser(row: unknown): UserType {
    const r = row as Record<string, unknown>;
    const permissionsData = (r.permissions as unknown[]) || [];
    const permissions = Array.isArray(permissionsData)
      ? (permissionsData as any[])
      : [];
    
    const roleStr = r.role as string;
    const validRoles = ['super_admin', 'tenant_admin', 'owner', 'pos_operator', 'manager', 'delivery_driver', 'supplier_manager', 'merchant_manager', 'customer', 'creator', 'auditor', 'accountant'];
    const role = validRoles.includes(roleStr) ? (roleStr as any) : 'customer';
    
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      email: r.email as string,
      name: r.name as string,
      role,
      permissions,
      metadata: (r.metadata as Record<string, unknown>) || {},
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

