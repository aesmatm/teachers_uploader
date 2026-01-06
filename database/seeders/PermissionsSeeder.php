<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Dashboard
            [
                'code' => 'admin.dashboard.view',
                'group_key' => 'admin_dashboard',
                'label_en' => 'View Dashboard',
                'label_ar' => 'عرض لوحة التحكم',
                'description_en' => 'Access to admin dashboard',
                'description_ar' => 'الوصول إلى لوحة تحكم الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Roles
            [
                'code' => 'admin.roles.read',
                'group_key' => 'admin_roles',
                'label_en' => 'Read Roles',
                'label_ar' => 'قراءة الأدوار',
                'description_en' => 'View roles list',
                'description_ar' => 'عرض قائمة الأدوار',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.roles.write',
                'group_key' => 'admin_roles',
                'label_en' => 'Write Roles',
                'label_ar' => 'كتابة الأدوار',
                'description_en' => 'Create and update roles',
                'description_ar' => 'إنشاء وتحديث الأدوار',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.roles.delete',
                'group_key' => 'admin_roles',
                'label_en' => 'Delete Roles',
                'label_ar' => 'حذف الأدوار',
                'description_en' => 'Delete roles',
                'description_ar' => 'حذف الأدوار',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Permissions
            [
                'code' => 'admin.permissions.read',
                'group_key' => 'admin_permissions',
                'label_en' => 'Read Permissions',
                'label_ar' => 'قراءة الصلاحيات',
                'description_en' => 'View permissions list',
                'description_ar' => 'عرض قائمة الصلاحيات',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.permissions.write',
                'group_key' => 'admin_permissions',
                'label_en' => 'Write Permissions',
                'label_ar' => 'كتابة الصلاحيات',
                'description_en' => 'Create and update permissions',
                'description_ar' => 'إنشاء وتحديث الصلاحيات',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.permissions.delete',
                'group_key' => 'admin_permissions',
                'label_en' => 'Delete Permissions',
                'label_ar' => 'حذف الصلاحيات',
                'description_en' => 'Delete permissions',
                'description_ar' => 'حذف الصلاحيات',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Admin Users
            [
                'code' => 'admin.users.read',
                'group_key' => 'admin_users',
                'label_en' => 'Read Admin Users',
                'label_ar' => 'قراءة مستخدمي الإدارة',
                'description_en' => 'View admin users list',
                'description_ar' => 'عرض قائمة مستخدمي الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.users.write',
                'group_key' => 'admin_users',
                'label_en' => 'Write Admin Users',
                'label_ar' => 'كتابة مستخدمي الإدارة',
                'description_en' => 'Create and update admin users',
                'description_ar' => 'إنشاء وتحديث مستخدمي الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.users.disable',
                'group_key' => 'admin_users',
                'label_en' => 'Disable Admin Users',
                'label_ar' => 'تعطيل مستخدمي الإدارة',
                'description_en' => 'Enable/disable admin users',
                'description_ar' => 'تفعيل/تعطيل مستخدمي الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.users.reset_password',
                'group_key' => 'admin_users',
                'label_en' => 'Reset Admin User Password',
                'label_ar' => 'إعادة تعيين كلمة مرور مستخدم الإدارة',
                'description_en' => 'Reset admin user password',
                'description_ar' => 'إعادة تعيين كلمة مرور مستخدم الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.users.assign_roles',
                'group_key' => 'admin_users',
                'label_en' => 'Assign Roles to Admin Users',
                'label_ar' => 'تعيين الأدوار لمستخدمي الإدارة',
                'description_en' => 'Assign roles to admin users',
                'description_ar' => 'تعيين الأدوار لمستخدمي الإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Mappings
            [
                'code' => 'admin.mappings.read',
                'group_key' => 'mappings',
                'label_en' => 'Read Mappings',
                'label_ar' => 'قراءة التعيينات',
                'description_en' => 'View teacher-subject-grade mappings',
                'description_ar' => 'عرض تعيينات المعلم-المادة-الصف',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.mappings.write',
                'group_key' => 'mappings',
                'label_en' => 'Write Mappings',
                'label_ar' => 'كتابة التعيينات',
                'description_en' => 'Create teacher-subject-grade mappings',
                'description_ar' => 'إنشاء تعيينات المعلم-المادة-الصف',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'admin.mappings.delete',
                'group_key' => 'mappings',
                'label_en' => 'Delete Mappings',
                'label_ar' => 'حذف التعيينات',
                'description_en' => 'Delete teacher-subject-grade mappings',
                'description_ar' => 'حذف تعيينات المعلم-المادة-الصف',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Files
            [
                'code' => 'files.read.any',
                'group_key' => 'files',
                'label_en' => 'Read Any Files',
                'label_ar' => 'قراءة أي ملفات',
                'description_en' => 'View any teacher files',
                'description_ar' => 'عرض أي ملفات للمعلمين',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'files.delete.any',
                'group_key' => 'files',
                'label_en' => 'Delete Any Files',
                'label_ar' => 'حذف أي ملفات',
                'description_en' => 'Delete any teacher files',
                'description_ar' => 'حذف أي ملفات للمعلمين',
                'is_system' => 1,
                'is_active' => 1,
            ],
            // Audit
            [
                'code' => 'admin.audit.read',
                'group_key' => 'audit',
                'label_en' => 'Read Audit Logs',
                'label_ar' => 'قراءة سجلات التدقيق',
                'description_en' => 'View activity logs',
                'description_ar' => 'عرض سجلات النشاط',
                'is_system' => 1,
                'is_active' => 1,
            ],
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(
                ['code' => $permission['code']],
                $permission
            );
        }
    }
}

