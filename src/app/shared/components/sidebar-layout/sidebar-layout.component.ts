import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface NavItem {
  label: string;
  icon: IconName;
  route: string;
  exact?: boolean;
  badge?: number;
  children?: NavItem[];
}

export interface UserProfile {
  name: string;
  email?: string;
  role: string;
  avatar?: string;
}

@Component({
  selector: 'app-sidebar-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  template: `
    <div class="layout-container">
      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="collapsed">
        <!-- Logo Section -->
        <div class="logo-section">
          <div class="logo-icon">
            <app-icon name="shield" size="md" />
          </div>
          @if (!collapsed) {
            <div class="logo-text">
              <span class="logo-brand">ORBIX</span>
              <span class="logo-role">{{ userRole }}</span>
            </div>
          }
          <button 
            class="collapse-btn"
            (click)="toggleCollapse()"
            [class.collapsed]="collapsed"
            title="{{ collapsed ? 'Expandir' : 'Colapsar' }}"
          >
            <app-icon [name]="collapsed ? 'chevron-right' : 'chevron-left'" size="sm" />
          </button>
        </div>

        <!-- Navigation -->
        <nav class="sidebar-nav">
          @for (item of navItems; track item.route) {
            <a 
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.exact || false }"
              class="nav-item"
              [class.collapsed]="collapsed"
              [title]="collapsed ? item.label : ''"
            >
              <div class="nav-icon">
                <app-icon [name]="item.icon" size="md" />
              </div>
              @if (!collapsed) {
                <span class="nav-label">{{ item.label }}</span>
                @if (item.badge) {
                  <span class="nav-badge">{{ item.badge }}</span>
                }
              }
              <!-- Tooltip for collapsed state -->
              @if (collapsed) {
                <div class="nav-tooltip">
                  <span>{{ item.label }}</span>
                  @if (item.badge) {
                    <span class="tooltip-badge">{{ item.badge }}</span>
                  }
                </div>
              }
            </a>
          }
        </nav>

        <!-- User Section -->
        <div class="user-section">
          @if (!collapsed) {
            <div class="user-info">
              <div class="user-avatar">
                @if (user.avatar) {
                  <img [src]="user.avatar" [alt]="user.name" />
                } @else {
                  <app-icon name="user" size="md" />
                }
              </div>
              <div class="user-details">
                <span class="user-name">{{ user.name }}</span>
                <span class="user-role">{{ user.role }}</span>
              </div>
            </div>
          }
          <button class="logout-btn" (click)="onLogout()" [class.collapsed]="collapsed">
            <app-icon name="log-out" size="sm" />
            @if (!collapsed) {
              <span>Cerrar sesión</span>
            }
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content" [class.sidebar-collapsed]="collapsed">
        <ng-content></ng-content>
      </main>
    </div>
  `,
  styles: [`
    .layout-container {
      display: flex;
      min-height: 100vh;
      background: #f7f8fa;
    }

    /* Sidebar */
    .sidebar {
      position: fixed;
      left: 0;
      top: 0;
      height: 100vh;
      width: 240px;
      background: linear-gradient(180deg, #1e1040 0%, #150c30 50%, #0f0b1e 100%);
      display: flex;
      flex-direction: column;
      z-index: 40;
      box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
      transition: width 0.2s ease;
      border-right: 1px solid rgba(255, 255, 255, 0.05);
    }

    .sidebar.collapsed {
      width: 68px;
    }

    /* Logo Section */
    .logo-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1.25rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
    }

    .sidebar.collapsed .logo-section {
      justify-content: center;
      padding: 1rem;
    }

    .logo-icon {
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 0.5rem;
      background: rgba(139, 92, 246, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #c4b5fd;
      flex-shrink: 0;
    }

    .logo-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .logo-brand {
      font-family: 'Nunito', sans-serif;
      font-weight: 700;
      font-size: 1rem;
      color: white;
      line-height: 1.2;
    }

    .logo-role {
      font-size: 0.65rem;
      color: #a78bfa;
      line-height: 1.2;
    }

    .collapse-btn {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.3);
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 0.25rem;
      transition: all 0.2s;
    }

    .collapse-btn:hover {
      color: rgba(255, 255, 255, 0.7);
      background: rgba(255, 255, 255, 0.05);
    }

    .collapse-btn.collapsed {
      position: static;
      transform: none;
      margin-top: 0.5rem;
    }

    /* Navigation */
    .sidebar-nav {
      flex: 1;
      padding: 1rem 0.625rem;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.625rem 0.75rem;
      border-radius: 0.75rem;
      color: rgba(255, 255, 255, 0.4);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.15s;
      margin-bottom: 0.125rem;
      position: relative;
    }

    .nav-item:hover {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.8);
    }

    .nav-item.active {
      background: rgba(139, 92, 246, 0.3);
      color: #e9d5ff;
      border: 1px solid rgba(139, 92, 246, 0.2);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    .nav-item.collapsed {
      justify-content: center;
    }

    .nav-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.25rem;
      height: 1.25rem;
      flex-shrink: 0;
    }

    .nav-label {
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nav-badge {
      background: #BFC621;
      color: white;
      font-size: 0.625rem;
      font-weight: 600;
      padding: 0.125rem 0.375rem;
      border-radius: 9999px;
    }

    /* Tooltip for collapsed nav */
    .nav-tooltip {
      position: absolute;
      left: 100%;
      top: 50%;
      transform: translateY(-50%);
      margin-left: 0.75rem;
      padding: 0.5rem 0.75rem;
      background: #1f2937;
      color: white;
      font-size: 0.75rem;
      border-radius: 0.5rem;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s;
      z-index: 50;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
    }

    .nav-item.collapsed:hover .nav-tooltip {
      opacity: 1;
    }

    .tooltip-badge {
      margin-left: 0.5rem;
      background: #BFC621;
      padding: 0.125rem 0.375rem;
      border-radius: 9999px;
    }

    /* User Section */
    .user-section {
      padding: 1rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .user-avatar {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background: rgba(139, 92, 246, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #c4b5fd;
      flex-shrink: 0;
      overflow: hidden;
    }

    .user-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }

    .user-name {
      font-size: 0.75rem;
      font-weight: 600;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-role {
      font-size: 0.65rem;
      color: #a78bfa;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
      padding: 0.5rem;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.3);
      font-size: 0.75rem;
      cursor: pointer;
      border-radius: 0.5rem;
      transition: all 0.2s;
    }

    .logout-btn:hover {
      color: #f87171;
      background: rgba(248, 113, 113, 0.1);
    }

    .logout-btn.collapsed {
      justify-content: center;
    }

    /* Main Content */
    .main-content {
      flex: 1;
      margin-left: 240px;
      min-height: 100vh;
      transition: margin-left 0.2s ease;
      background: #f7f8fa;
    }

    .main-content.sidebar-collapsed {
      margin-left: 68px;
    }
  `]
})
export class SidebarLayoutComponent {
  @Input() navItems: NavItem[] = [];
  @Input() user: UserProfile = { name: 'Usuario', role: 'Admin' };
  @Input() userRole = 'Administrador';
  @Input() collapsed = false;
  
  @Output() collapseChange = new EventEmitter<boolean>();
  @Output() logout = new EventEmitter<void>();

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    this.collapseChange.emit(this.collapsed);
  }

  onLogout(): void {
    this.logout.emit();
  }
}
