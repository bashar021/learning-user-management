# Database ER Diagram

Entity–relationship diagram of the `learning-user-management` schema (RBAC + ABAC).

> **How to view the diagram:** open this file in VS Code and click the
> **"Open Preview"** icon (top-right, or `Cmd/Ctrl+Shift+V`). VS Code and GitHub
> render the Mermaid block below as a visual diagram. No extra tooling needed.

```mermaid
erDiagram
  User {
    string id PK
    string email UK
    string name
  }
  Role {
    string id PK
    string name UK
  }
  Permission {
    string id PK
    string name UK
    string resourceTypeId FK
    string actionId FK
  }
  ResourceType {
    string id PK
    string name UK
  }
  Action {
    string id PK
    string name UK
  }
  Policy {
    string id PK
    string name UK
    string effect
    json   document
  }
  RefreshToken {
    string   id PK
    string   token UK
    string   userId FK
    datetime expiresAt
    datetime revokedAt
  }
  UserAttribute {
    string id PK
    string userId FK
    string key
    string value
  }
  AuditLog {
    string id PK
    string action
    string entityType
    string entityId
    string userId
  }

  UserRole {
    string id PK
    string userId FK
    string roleId FK
  }
  RolePermission {
    string id PK
    string roleId FK
    string permissionId FK
  }
  RolePolicy {
    string id PK
    string roleId FK
    string policyId FK
  }
  UserPermission {
    string id PK
    string userId FK
    string permissionId FK
    string effect
  }
  UserPolicy {
    string id PK
    string userId FK
    string policyId FK
  }

  User           ||--o{ UserRole       : "has"
  Role           ||--o{ UserRole       : "assigned in"
  Role           ||--o{ RolePermission : "grants"
  Permission     ||--o{ RolePermission : "granted via"
  Role           ||--o{ RolePolicy     : "attaches"
  Policy         ||--o{ RolePolicy     : "attached via"
  ResourceType   |o--o{ Permission     : "typed as"
  Action         |o--o{ Permission     : "acted as"
  User           ||--o{ RefreshToken   : "owns"
  User           ||--o{ UserAttribute  : "described by"
  User           ||--o{ UserPermission : "directly granted"
  Permission     ||--o{ UserPermission : "granted via"
  User           ||--o{ UserPolicy     : "directly attached"
  Policy         ||--o{ UserPolicy     : "attached via"
```

## Legend

- `PK` = primary key, `FK` = foreign key, `UK` = unique.
- `||--o{` = one-to-many (one on the `||` side, many on the `o{` side).
- `|o--o{` = optional one-to-many (the `|o` side is nullable — a permission may
  have no resource type / action).
- **`AuditLog`** is intentionally standalone (no foreign keys) so logs survive
  user/role deletion; it only stores a plain `userId` string, not a relation.

## Reading the access model

- **RBAC:** `User → UserRole → Role → RolePermission → Permission`
- **Structured permissions:** `Permission → ResourceType + Action`
- **Policies (ABAC rules):** attached to roles (`RolePolicy`) or directly to
  users (`UserPolicy`); conditions live in `Policy.document` (JSON).
- **ABAC subject attributes:** `User → UserAttribute` (key/value).
- **Direct overrides:** `User → UserPermission` (`effect: allow | deny`).
