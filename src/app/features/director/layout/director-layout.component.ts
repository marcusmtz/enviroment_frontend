import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, RouterOutlet } from '@angular/router';
import { SidebarLayoutComponent, NavItem, UserProfile } from '../../../shared/components';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-director-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarLayoutComponent, RouterOutlet],
  template: `
    <app-sidebar-layout
      [navItems]="navItems"
      [user]="user"
      [userRole]="'Directora Académica'"
      [collapsed]="false"
      (logout)="onLogout()"
    >
      <router-outlet />
    </app-sidebar-layout>
  `
})
export class DirectorLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  navItems: NavItem[] = [
    { 
      label: 'Dashboard', 
      icon: 'layout', 
      route: '/director',
      exact: true 
    },
    { 
      label: 'Carga Académica', 
      icon: 'cloud-upload', 
      route: '/director/upload',
      badge: 2
    },
    { 
      label: 'Horarios', 
      icon: 'calendar', 
      route: '/director/schedules'
    },
    { 
      label: 'Revisión', 
      icon: 'check-circle', 
      route: '/director/review'
    },
    { 
      label: 'Solicitudes', 
      icon: 'clipboard', 
      route: '/director/requests',
      badge: 3
    },
    { 
      label: 'Conflictos', 
      icon: 'alert-triangle', 
      route: '/director/conflicts'
    }
  ];

  user: UserProfile = {
    name: 'Dra. María López',
    email: 'maria.lopez@upeu.edu.pe',
    role: 'Directora Académica'
  };

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
