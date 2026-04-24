import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface ProgressStep {
  label: string;
  completed: boolean;
  icon?: IconName;
}

@Component({
  selector: 'app-progress-card',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="progress-card">
      <!-- Header -->
      <div class="progress-header">
        <div class="header-icon">
          <app-icon [name]="icon" size="lg" />
        </div>
        <div class="header-text">
          <h3 class="title">{{ title }}</h3>
          <p class="subtitle">{{ subtitle }}</p>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="progress-section">
        <div class="progress-info">
          <span class="progress-label">{{ progressLabel }}</span>
          <span class="progress-value">{{ progress }}%</span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill"
            [style.width.%]="progress"
            [class.completed]="progress >= 100"
          ></div>
        </div>
      </div>

      <!-- Steps -->
      @if (steps.length > 0) {
        <div class="steps-section">
          <div class="steps-grid">
            @for (step of steps; track $index) {
              <div 
                class="step-item"
                [class.completed]="step.completed"
              >
                <div class="step-icon">
                  @if (step.completed) {
                    <app-icon name="check-circle" size="sm" />
                  } @else {
                    <div class="step-dot"></div>
                  }
                </div>
                <span class="step-label">{{ step.label }}</span>
              </div>
            }
          </div>
        </div>
      }

      <!-- Custom Content -->
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .progress-card {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .progress-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .header-icon {
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 50%;
      background: rgba(191, 198, 33, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BFC621;
      flex-shrink: 0;
    }

    .header-text {
      flex: 1;
    }

    .title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 0.25rem 0;
    }

    .subtitle {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0;
    }

    .progress-section {
      margin-bottom: 1.5rem;
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .progress-label {
      font-size: 0.875rem;
      color: #6b7280;
    }

    .progress-value {
      font-size: 0.875rem;
      font-weight: 700;
      color: #BFC621;
    }

    .progress-bar {
      width: 100%;
      height: 0.75rem;
      background: #f3f4f6;
      border-radius: 9999px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #BFC621, #9fa818);
      border-radius: 9999px;
      transition: width 0.4s ease;
    }

    .progress-fill.completed {
      background: linear-gradient(90deg, #10b981, #059669);
    }

    .steps-section {
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
    }

    .steps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 1rem;
    }

    .step-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      border-radius: 0.5rem;
      background: #f9fafb;
      transition: all 0.2s;
    }

    .step-item.completed {
      background: rgba(191, 198, 33, 0.08);
    }

    .step-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.25rem;
      height: 1.25rem;
    }

    .step-item.completed .step-icon {
      color: #BFC621;
    }

    .step-dot {
      width: 0.375rem;
      height: 0.375rem;
      border-radius: 50%;
      background: #9ca3af;
    }

    .step-label {
      font-size: 0.75rem;
      font-weight: 500;
      color: #6b7280;
    }

    .step-item.completed .step-label {
      color: #BFC621;
    }
  `]
})
export class ProgressCardComponent {
  @Input() title = 'Procesando...';
  @Input() subtitle = 'Por favor espera';
  @Input() progress = 0;
  @Input() progressLabel = 'Progreso total';
  @Input() icon: IconName = 'loader';
  @Input() steps: ProgressStep[] = [];
}
