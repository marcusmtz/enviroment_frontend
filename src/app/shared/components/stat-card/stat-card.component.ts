import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export type StatTrend = 'up' | 'down' | 'neutral';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="stat-card" [class.compact]="compact">
      <!-- Header with icon -->
      @if (icon) {
        <div class="stat-header">
          <div class="stat-icon" [style.background-color]="iconBgColor" [style.color]="iconColor">
            <app-icon [name]="icon" size="md" />
          </div>
          @if (trend) {
            <div class="trend-badge" [class]="'trend-' + trend">
              @if (trend === 'up') {
                <app-icon name="trending-up" size="sm" />
              } @else if (trend === 'down') {
                <app-icon name="trending-down" size="sm" />
              }
              <span>{{ trendValue }}</span>
            </div>
          }
        </div>
      }

      <!-- Value -->
      <div class="stat-value" [class.large]="!compact">
        {{ value }}
      </div>

      <!-- Label -->
      <div class="stat-label">
        {{ label }}
      </div>

      <!-- Description -->
      @if (description) {
        <div class="stat-description">
          {{ description }}
        </div>
      }

      <!-- Footer slot -->
      <div class="stat-footer">
        <ng-content select="[footer]"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      padding: 1.25rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      transition: all 0.2s ease;
    }

    .stat-card:hover {
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .stat-card.compact {
      padding: 1rem;
    }

    .stat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .stat-icon {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .trend-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem 0.5rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .trend-up {
      background: #d1fae5;
      color: #059669;
    }

    .trend-down {
      background: #fee2e2;
      color: #dc2626;
    }

    .trend-neutral {
      background: #f3f4f6;
      color: #6b7280;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: #1f2937;
      line-height: 1;
      margin-bottom: 0.375rem;
    }

    .stat-value.large {
      font-size: 2.5rem;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #6b7280;
      font-weight: 500;
    }

    .stat-description {
      font-size: 0.75rem;
      color: #9ca3af;
      margin-top: 0.5rem;
    }

    .stat-footer {
      margin-top: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid #f3f4f6;
    }
  `]
})
export class StatCardComponent {
  @Input() value: string | number = 0;
  @Input() label = '';
  @Input() description?: string;
  @Input() icon?: IconName;
  @Input() iconBgColor = 'rgba(191, 198, 33, 0.1)';
  @Input() iconColor = '#BFC621';
  @Input() trend?: StatTrend;
  @Input() trendValue?: string;
  @Input() compact = false;
}
