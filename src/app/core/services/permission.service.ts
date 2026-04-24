import { Injectable, inject, computed, signal } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

// Enum de permisos (debe coincidir con el backend)
export enum Permission {
  // Dashboard
  DASHBOARD_VIEW = 'DASHBOARD_VIEW',

  // Carga Académica
  ACADEMIC_LOAD_VIEW = 'ACADEMIC_LOAD_VIEW',
  ACADEMIC_LOAD_UPLOAD = 'ACADEMIC_LOAD_UPLOAD',
  ACADEMIC_LOAD_REVIEW = 'ACADEMIC_LOAD_REVIEW',
  ACADEMIC_LOAD_CONFIRM = 'ACADEMIC_LOAD_CONFIRM',
  ACADEMIC_LOAD_DELETE = 'ACADEMIC_LOAD_DELETE',

  // Horarios
  SCHEDULE_VIEW = 'SCHEDULE_VIEW',
  SCHEDULE_CREATE = 'SCHEDULE_CREATE',
  SCHEDULE_EDIT = 'SCHEDULE_EDIT',
  SCHEDULE_DELETE = 'SCHEDULE_DELETE',
  SCHEDULE_PUBLISH = 'SCHEDULE_PUBLISH',
  SCHEDULE_GENERATE = 'SCHEDULE_GENERATE',

  // Ambientes
  ENVIRONMENT_VIEW = 'ENVIRONMENT_VIEW',
  ENVIRONMENT_CREATE = 'ENVIRONMENT_CREATE',
  ENVIRONMENT_EDIT = 'ENVIRONMENT_EDIT',
  ENVIRONMENT_DELETE = 'ENVIRONMENT_DELETE',

  // Recursos
  RESOURCE_VIEW = 'RESOURCE_VIEW',
  RESOURCE_CREATE = 'RESOURCE_CREATE',
  RESOURCE_EDIT = 'RESOURCE_EDIT',
  RESOURCE_DELETE = 'RESOURCE_DELETE',

  // Usuarios
  USER_VIEW = 'USER_VIEW',
  USER_CREATE = 'USER_CREATE',
  USER_EDIT = 'USER_EDIT',
  USER_DELETE = 'USER_DELETE',

  // Roles
  ROLE_VIEW = 'ROLE_VIEW',
  ROLE_CREATE = 'ROLE_CREATE',
  ROLE_EDIT = 'ROLE_EDIT',
  ROLE_DELETE = 'ROLE_DELETE',

  // Reportes
  REPORT_VIEW = 'REPORT_VIEW',
  REPORT_EXPORT = 'REPORT_EXPORT',

  // Configuración
  CONFIG_VIEW = 'CONFIG_VIEW',
  CONFIG_EDIT = 'CONFIG_EDIT',

  // Incidencias
  INCIDENT_VIEW = 'INCIDENT_VIEW',
  INCIDENT_CREATE = 'INCIDENT_CREATE',
  INCIDENT_RESOLVE = 'INCIDENT_RESOLVE',

  // Reservas
  RESERVATION_VIEW = 'RESERVATION_VIEW',
  RESERVATION_CREATE = 'RESERVATION_CREATE',
  RESERVATION_APPROVE = 'RESERVATION_APPROVE',
  RESERVATION_REJECT = 'RESERVATION_REJECT',
}

// Roles del sistema
export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  DIRECTOR = 'DIRECTOR',
  COORDINATOR = 'COORDINATOR',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  IT_SUPPORT = 'IT_SUPPORT',
}

// Items de menú con permisos requeridos
export interface MenuItem {
  label: string;
  icon: string;
  route: string;
  permissions?: Permission[];
  roles?: Role[];
  badge?: number;
}

// Menú por rol
export const ROLE_MENU: Record<Role, MenuItem[]> = {
  [Role.SUPER_ADMIN]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Carga Académica', icon: 'cloud-upload', route: '/academic-load', permissions: [Permission.ACADEMIC_LOAD_VIEW] },
    { label: 'Horarios', icon: 'calendar', route: '/schedules', permissions: [Permission.SCHEDULE_VIEW] },
    { label: 'Ambientes', icon: 'building', route: '/environments', permissions: [Permission.ENVIRONMENT_VIEW] },
    { label: 'Recursos', icon: 'package', route: '/resources', permissions: [Permission.RESOURCE_VIEW] },
    { label: 'Usuarios', icon: 'users', route: '/users', permissions: [Permission.USER_VIEW] },
    { label: 'Roles', icon: 'shield', route: '/roles', permissions: [Permission.ROLE_VIEW] },
    { label: 'Reportes', icon: 'file-text', route: '/reports', permissions: [Permission.REPORT_VIEW] },
    { label: 'Configuración', icon: 'settings', route: '/settings', permissions: [Permission.CONFIG_VIEW] },
  ],

  [Role.ADMIN]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Usuarios', icon: 'users', route: '/users', permissions: [Permission.USER_VIEW] },
    { label: 'Roles', icon: 'shield', route: '/roles', permissions: [Permission.ROLE_VIEW] },
    { label: 'Ambientes', icon: 'building', route: '/environments', permissions: [Permission.ENVIRONMENT_VIEW] },
    { label: 'Recursos', icon: 'package', route: '/resources', permissions: [Permission.RESOURCE_VIEW] },
    { label: 'Reportes', icon: 'file-text', route: '/reports', permissions: [Permission.REPORT_VIEW] },
    { label: 'Configuración', icon: 'settings', route: '/settings', permissions: [Permission.CONFIG_VIEW] },
  ],

  [Role.DIRECTOR]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Carga Académica', icon: 'cloud-upload', route: '/academic-load', permissions: [Permission.ACADEMIC_LOAD_VIEW] },
    { label: 'Horarios', icon: 'calendar', route: '/schedules', permissions: [Permission.SCHEDULE_VIEW] },
    { label: 'Revisión', icon: 'check-circle', route: '/review', permissions: [Permission.ACADEMIC_LOAD_REVIEW] },
    { label: 'Solicitudes', icon: 'clipboard', route: '/requests', permissions: [Permission.RESERVATION_VIEW] },
    { label: 'Conflictos', icon: 'alert-triangle', route: '/conflicts', permissions: [Permission.SCHEDULE_VIEW] },
  ],

  [Role.COORDINATOR]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Horarios', icon: 'calendar', route: '/schedules', permissions: [Permission.SCHEDULE_VIEW] },
    { label: 'Ambientes', icon: 'building', route: '/environments', permissions: [Permission.ENVIRONMENT_VIEW] },
    { label: 'Recursos', icon: 'package', route: '/resources', permissions: [Permission.RESOURCE_VIEW] },
    { label: 'Incidencias', icon: 'alert-circle', route: '/incidents', permissions: [Permission.INCIDENT_VIEW] },
  ],

  [Role.TEACHER]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Mi Horario', icon: 'calendar', route: '/my-schedule', permissions: [Permission.SCHEDULE_VIEW] },
    { label: 'Reservar Aula', icon: 'door-open', route: '/reserve', permissions: [Permission.RESERVATION_CREATE] },
    { label: 'Incidencias', icon: 'alert-circle', route: '/incidents', permissions: [Permission.INCIDENT_VIEW] },
  ],

  [Role.STUDENT]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Mi Horario', icon: 'calendar', route: '/my-schedule', permissions: [Permission.SCHEDULE_VIEW] },
    { label: 'Reservar Aula', icon: 'door-open', route: '/reserve', permissions: [Permission.RESERVATION_CREATE] },
  ],

  [Role.IT_SUPPORT]: [
    { label: 'Dashboard', icon: 'layout', route: '/dashboard', permissions: [Permission.DASHBOARD_VIEW] },
    { label: 'Laboratorios', icon: 'monitor', route: '/labs', permissions: [Permission.ENVIRONMENT_VIEW] },
    { label: 'Recursos', icon: 'package', route: '/resources', permissions: [Permission.RESOURCE_VIEW] },
    { label: 'Incidencias', icon: 'alert-circle', route: '/incidents', permissions: [Permission.INCIDENT_VIEW] },
  ],
};

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private authService = inject(AuthService);
  private router = inject(Router);

  /**
   * Obtiene el menú para el rol actual del usuario
   */
  getMenuForCurrentUser(): MenuItem[] {
    const user = this.authService.getCurrentUser();
    if (!user) return [];

    const primaryRole = user.roles[0] as Role;
    const menu = ROLE_MENU[primaryRole] || [];

    // Filtrar por permisos del usuario
    return menu.filter(item => {
      if (!item.permissions || item.permissions.length === 0) return true;
      return this.hasAnyPermission(item.permissions);
    });
  }

  /**
   * Verifica si tiene un permiso específico
   */
  hasPermission(permission: Permission): boolean {
    return this.authService.hasPermission(permission);
  }

  /**
   * Verifica si tiene alguno de los permisos
   */
  hasAnyPermission(permissions: Permission[]): boolean {
    return this.authService.hasAnyPermission(permissions);
  }

  /**
   * Verifica si tiene todos los permisos
   */
  hasAllPermissions(permissions: Permission[]): boolean {
    return this.authService.hasAllPermissions(permissions);
  }

  /**
   * Verifica si tiene un rol específico
   */
  hasRole(role: Role): boolean {
    return this.authService.hasRole(role);
  }

  /**
   * Verifica si tiene alguno de los roles
   */
  hasAnyRole(roles: Role[]): boolean {
    return this.authService.hasAnyRole(roles);
  }

  /**
   * Obtiene el nombre legible del rol
   */
  getRoleDisplayName(role: Role | string): string {
    const names: Record<string, string> = {
      [Role.SUPER_ADMIN]: 'Super Administrador',
      [Role.ADMIN]: 'Administrador',
      [Role.DIRECTOR]: 'Directora Académica',
      [Role.COORDINATOR]: 'Coordinador',
      [Role.TEACHER]: 'Docente',
      [Role.STUDENT]: 'Estudiante',
      [Role.IT_SUPPORT]: 'Soporte IT',
    };
    return names[role] || role;
  }

  /**
   * Verifica si puede realizar una acción sobre un recurso
   */
  can(action: 'view' | 'create' | 'edit' | 'delete', resource: string): boolean {
    const permissionMap: Record<string, Record<string, Permission>> = {
      'schedule': {
        'view': Permission.SCHEDULE_VIEW,
        'create': Permission.SCHEDULE_CREATE,
        'edit': Permission.SCHEDULE_EDIT,
        'delete': Permission.SCHEDULE_DELETE,
      },
      'user': {
        'view': Permission.USER_VIEW,
        'create': Permission.USER_CREATE,
        'edit': Permission.USER_EDIT,
        'delete': Permission.USER_DELETE,
      },
      'environment': {
        'view': Permission.ENVIRONMENT_VIEW,
        'create': Permission.ENVIRONMENT_CREATE,
        'edit': Permission.ENVIRONMENT_EDIT,
        'delete': Permission.ENVIRONMENT_DELETE,
      },
    };

    const permission = permissionMap[resource]?.[action];
    return permission ? this.hasPermission(permission) : false;
  }

  /**
   * Guard para proteger rutas por permisos
   */
  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredPermissions = route.data['permissions'] as Permission[];
    
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const hasPermission = this.hasAnyPermission(requiredPermissions);
    
    if (!hasPermission) {
      console.warn('Acceso denegado. Permisos requeridos:', requiredPermissions);
      this.router.navigate(['/dashboard'], {
        queryParams: { accessDenied: true }
      });
      return false;
    }

    return true;
  }
}
