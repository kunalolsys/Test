# Indexing strategy
- User: partial unique email among non-deleted records; `{role,isDeleted,isActive}` for role/user lists.
- Lead: `{isDeleted,createdAt}`, `{assignedSalesPerson,isDeleted,createdAt}`, `{paymentStatus,dueAmount,isDeleted}`, `whatsappNumber`, `{companyName,isDeleted}`, `{source,leadType,createdAt}`, `{tags,categories}`.
- AuditLog: `{entityType,entityId,createdAt}`, `{performedBy,createdAt}`, `{module,action,createdAt}`.
- Session: TTL on `expiresAt`, plus `{user,revokedAt}`.
- PasswordReset: TTL on `expiresAt`, plus `{tokenHash,usedAt}`.
Create only indexes justified by query patterns. Validate with `explain('executionStats')`; monitor write overhead and index size.
