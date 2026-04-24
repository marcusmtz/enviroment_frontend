import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, IconComponent],
  template: `
    <div class="page-header">
      <div class="header-content">
        @if (backRoute) {
          <a [routerLink]="backRoute" class="back-link">
            <app-icon name="arrow-left" size="sm" />
            <span>Volver</span>
          </a>
        }
        <div class="title-section">
          @if (icon) {
            <app-icon [name]="icon" size="lg" class="title-icon" />
          }
          <h1 class="title">{{ title }}</h1>
          @if (subtitle) {
            <p class="subtitle">{{ subtitle }}</p>
          }
        </div>
      </div>
      
      <div class="header-actions">
        <ng-content />
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #dee2e6;
    }
    
    .header-content {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.9rem;
      color: #6c757d;
      text-decoration: none;
      transition: color 0.2s;
    }
    
    .back-link:hover {
      color: #0d6efd;
    }
    
    .title-section {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .title-icon {
      color: #0d6efd;
    }
    
    .title {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      color: #212529;
    }
    
    .subtitle {
      margin: 0;
      font-size: 0.95rem;
      color: #6c757d;
    }
    
    .header-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }
  `]
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() backRoute?: string;
  @Input() icon?: IconName;
}
