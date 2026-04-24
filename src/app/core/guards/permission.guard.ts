import { Injectable, inject } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { PermissionService, Permission } from '../services/permission.service';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  private permissionService = inject(PermissionService);
  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | boolean | UrlTree {
    // Si no está autenticado, redirigir al login
    if (!this.authService.isAuthenticated()) {
      return this.router.createUrlTree(['/login']);
    }

    // Obtener permisos requeridos de la ruta
    const requiredPermissions = route.data['permissions'] as Permission[];
    const requiredRoles = route.data['roles'] as string[];

    // Si no requiere permisos ni roles específicos, permitir acceso
    if ((!requiredPermissions || requiredPermissions.length === 0) && 
        (!requiredRoles || requiredRoles.length === 0)) {
      return true;
    }

    // Verificar roles
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = this.permissionService.hasAnyRole(requiredRoles as any);
      if (!hasRole) {
        console.warn('Acceso denegado. Roles requeridos:', requiredRoles);
        return this.router.createUrlTree(['/dashboard'], {
          queryParams: { accessDenied: true, reason: 'insufficient_role' }
        });
      }
    }

    // Verificar permisos
    if (requiredPermissions && requiredPermissions.length > 0) {
      const hasPermission = this.permissionService.hasAnyPermission(requiredPermissions);
      if (!hasPermission) {
        console.warn('Acceso denegado. Permisos requeridos:', requiredPermissions);
        return this.router.createUrlTree(['/dashboard'], {
          queryParams: { accessDenied: true, reason: 'insufficient_permission' }
        });
      }
    }

    return true;
  }
}

/**
 * Factory para crear guards con permisos específicos
 * Uso en rutas: canActivate: [createPermissionGuard(Permission.SCHEDULE_EDIT)]
 */
export function createPermissionGuard(...permissions: Permission[]) {
  return () => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);
    const authService = inject(AuthService);

    // Si no está autenticado
    if (!authService.isAuthenticated()) {
      return router.createUrlTree(['/login']);
    }

    // Verificar permisos
    const hasPermission = permissionService.hasAnyPermission(permissions);
    
    if (hasPermission) {
      return true;
    }
    
    console.warn('Guard: Permisos requeridos:', permissions);
    return router.createUrlTree(['/dashboard'], {
      queryParams: { accessDenied: true }
    });
  };
}

/**
 * Factory para crear guards con roles específicos
 * Uso en rutas: canActivate: [createRoleGuard(Role.ADMIN, Role.DIRECTOR)]
 */
export function createRoleGuard(...roles: string[]) {
  return () => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);
    const authService = inject(AuthService);

    // Si no está autenticado
    if (!authService.isAuthenticated()) {
      return router.createUrlTree(['/login']);
    }

    // Verificar roles
    const hasRole = permissionService.hasAnyRole(roles as any);
    
    if (hasRole) {
      return true;
    }
    
    console.warn('Guard: Roles requeridos:', roles);
    return router.createUrlTree(['/dashboard'], {
      queryParams: { accessDenied: true }
    });
  };
}
