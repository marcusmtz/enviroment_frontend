import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 
  | 'default' 
  | 'primary' 
  | 'secondary' 
  | 'success' 
  | 'warning' 
  | 'danger' 
  | 'info'
  | 'lime'
  | 'ghost';

export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      class="badge"
      [class]="'variant-' + variant"
      [class]="'size-' + size"
      [class.pill]="pill"
      [class.outline]="outline"
    >
      @if (dot) {
        <span class="badge-dot" [style.background-color]="dotColor"></span>
      }
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-weight: 600;
      white-space: nowrap;
      transition: all 0.2s;
    }

    /* Sizes */
    .badge.size-xs {
      padding: 0.125rem 0.5rem;
      font-size: 0.625rem;
      border-radius: 0.25rem;
    }

    .badge.size-sm {
      padding: 0.25rem 0.625rem;
      font-size: 0.75rem;
      border-radius: 0.375rem;
    }

    .badge.size-md {
      padding: 0.375rem 0.75rem;
      font-size: 0.875rem;
      border-radius: 0.5rem;
    }

    .badge.size-lg {
      padding: 0.5rem 1rem;
      font-size: 1rem;
      border-radius: 0.625rem;
    }

    /* Pill variant */
    .badge.pill {
      border-radius: 9999px;
    }

    /* Badge dot */
    .badge-dot {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 50%;
    }

    /* Variants */
    .badge.variant-default {
      background: #f3f4f6;
      color: #374151;
    }

    .badge.variant-default.outline {
      background: transparent;
      border: 1px solid #d1d5db;
    }

    .badge.variant-primary {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .badge.variant-primary.outline {
      background: transparent;
      border: 1px solid #3b82f6;
      color: #1d4ed8;
    }

    .badge.variant-secondary {
      background: #ede9fe;
      color: #6d28d9;
    }

    .badge.variant-secondary.outline {
      background: transparent;
      border: 1px solid #8b5cf6;
      color: #6d28d9;
    }

    .badge.variant-success {
      background: #d1fae5;
      color: #047857;
    }

    .badge.variant-success.outline {
      background: transparent;
      border: 1px solid #10b981;
      color: #047857;
    }

    .badge.variant-warning {
      background: #fef3c7;
      color: #b45309;
    }

    .badge.variant-warning.outline {
      background: transparent;
      border: 1px solid #f59e0b;
      color: #b45309;
    }

    .badge.variant-danger {
      background: #fee2e2;
      color: #b91c1c;
    }

    .badge.variant-danger.outline {
      background: transparent;
      border: 1px solid #ef4444;
      color: #b91c1c;
    }

    .badge.variant-info {
      background: #cffafe;
      color: #0e7490;
    }

    .badge.variant-info.outline {
      background: transparent;
      border: 1px solid #06b6d4;
      color: #0e7490;
    }

    .badge.variant-lime {
      background: rgba(191, 198, 33, 0.15);
      color: #5a6010;
    }

    .badge.variant-lime.outline {
      background: transparent;
      border: 1px solid #BFC621;
      color: #5a6010;
    }

    .badge.variant-ghost {
      background: transparent;
      color: #6b7280;
    }
  `]
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'default';
  @Input() size: BadgeSize = 'sm';
  @Input() pill = true;
  @Input() outline = false;
  @Input() dot = false;
  @Input() dotColor = '#BFC621';
}
