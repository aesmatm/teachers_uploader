# Phase 4 - Admin System Setup Guide

## Backend Setup

### 1. Run Migrations

```bash
docker-compose exec app php artisan migrate --force
```

This will create the following new tables:
- `roles`
- `permissions`
- `role_permissions`
- `admin_users`
- `admin_user_roles`
- `activity_logs`

### 2. Run Seeders

```bash
docker-compose exec app php artisan db:seed --force
```

This will create:
- 2 Roles: IT_SUPER_ADMIN, SCHOOL_MANAGER
- 18 Permissions (all admin permissions)
- 1 Admin User: it.admin@example.com / admin12345 (with IT_SUPER_ADMIN role)

### 3. Admin Login Credentials

**Default Admin User:**
- Email: `it.admin@example.com`
- Password: `admin12345`
- Role: IT_SUPER_ADMIN (has all permissions)

## Admin API Endpoints

All admin endpoints are prefixed with `/api/admin` and require authentication.

### Authentication
- `POST /api/admin/auth/login` - Login (public)
- `POST /api/admin/auth/logout` - Logout
- `GET /api/admin/auth/me` - Get current admin user

### Roles
- `GET /api/admin/roles` - List roles
- `POST /api/admin/roles` - Create role
- `GET /api/admin/roles/{id}` - Get role
- `PUT /api/admin/roles/{id}` - Update role
- `DELETE /api/admin/roles/{id}` - Delete role
- `GET /api/admin/roles/{id}/permissions` - Get role permissions
- `PUT /api/admin/roles/{id}/permissions` - Update role permissions

### Permissions
- `GET /api/admin/permissions` - List permissions
- `POST /api/admin/permissions` - Create permission
- `GET /api/admin/permissions/{id}` - Get permission
- `PUT /api/admin/permissions/{id}` - Update permission
- `DELETE /api/admin/permissions/{id}` - Delete permission

### Admin Users
- `GET /api/admin/users` - List admin users
- `POST /api/admin/users` - Create admin user
- `GET /api/admin/users/{id}` - Get admin user
- `PUT /api/admin/users/{id}` - Update admin user
- `POST /api/admin/users/{id}/disable` - Enable/disable user
- `POST /api/admin/users/{id}/reset-password` - Reset password
- `PUT /api/admin/users/{id}/roles` - Assign roles

### Mappings
- `GET /api/admin/mappings/teacher-subject-grade` - List mappings
- `POST /api/admin/mappings/teacher-subject-grade` - Create mapping
- `DELETE /api/admin/mappings/teacher-subject-grade/{id}` - Delete mapping

### Files
- `GET /api/admin/files` - List files (with filters)
- `DELETE /api/admin/files/{id}` - Delete file

### Audit
- `GET /api/admin/audit` - List activity logs (with filters)

### Stats
- `GET /api/admin/stats` - Dashboard statistics

### Lookups
- `GET /api/admin/teachers` - List teachers
- `GET /api/admin/grades` - List grades
- `GET /api/admin/subjects` - List subjects

## Important Notes

1. **Token Storage**: Admin tokens are stored separately from teacher tokens
2. **Permissions**: All endpoints require specific permissions
3. **IT_SUPER_ADMIN**: Has all permissions automatically
4. **System Roles/Permissions**: Cannot be deleted or modified (is_system=1)
5. **Safety**: Cannot disable the only active IT_SUPER_ADMIN account

## Next Steps

Frontend implementation is in progress. See Frontend section for admin dashboard setup.

