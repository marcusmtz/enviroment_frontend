import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, RouterOutlet } from '@angular/router';
import { PermissionService, MenuItem, Role } from '../../core/services/permission.service';
import { AuthService } from '../../core/services/auth.service';
import { SidebarLayoutComponent, NavItem, UserProfile } from '../../shared/components';

@Component({
  selector: 'app-dynamic-role-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarLayoutComponent, RouterOutlet],
  template: `
    @if (user()) {
      <app-sidebar-layout
        [navItems]="navItems()"
        [user]="userProfile()"
        [userRole]="roleDisplayName()"
        [collapsed]="collapsed()"
        (collapseChange)="collapsed.set($event)"
        (logout)="onLogout()"
      >
        <router-outlet />
      </app-sidebar-layout>
    } @else {
      <div class="loading-layout">
        <div class="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    }
  `,
  styles: [`
    .loading-layout {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: #f7f8fa;
    }

    .loading-spinner {
      width: 3rem;
      height: 3rem;
      border: 3px solid #e5e7eb;
      border-top-color: #BFC621;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .loading-layout p {
      margin-top: 1rem;
      color: #6b7280;
      font-size: 0.875rem;
    }
  `]
})
export class DynamicRoleLayoutComponent {
  protected router = inject(Router);
  private permissionService = inject(PermissionService);
  private authService = inject(AuthService);

  // Signals
  collapsed = signal(false);

  // Computed values
  user = computed(() => this.authService.currentUser());
  
  primaryRole = computed(() => {
    const user = this.user();
    return user?.roles[0] as Role || null;
  });

  roleDisplayName = computed(() => {
    const role = this.primaryRole();
    return role ? this.permissionService.getRoleDisplayName(role) : 'Usuario';
  });

  menuItems = computed(() => {
    return this.permissionService.getMenuForCurrentUser();
  });

  navItems = computed<NavItem[]>(() => {
    return this.menuItems().map(item => ({
      label: item.label,
      icon: item.icon as any,
      route: item.route,
      exact: item.route === '/dashboard',
      badge: item.badge
    }));
  });

  userProfile = computed<UserProfile>(() => {
    const user = this.user();
    return {
      name: user?.username || 'Usuario',
      email: user?.email || '',
      role: this.roleDisplayName()
    };
  });

  constructor() {
    // Verificar autenticación al inicializar
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        this.router.navigate(['/login']);
      }
    });
  }
}
