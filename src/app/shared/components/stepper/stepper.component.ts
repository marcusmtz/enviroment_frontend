import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface Step {
  label: string;
  description?: string;
  icon: IconName;
}

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="stepper-container">
      <div class="steps-wrapper">
        @for (step of steps; track $index; let i = $index) {
          <div class="step-item" [class.flex-1]="i < steps.length - 1">
            <div class="step-content">
              <!-- Icon Circle -->
              <div 
                class="step-circle"
                [class.completed]="currentStep > i"
                [class.active]="currentStep === i"
                [class.pending]="currentStep < i"
              >
                @if (currentStep > i) {
                  <app-icon name="check" size="sm" />
                } @else {
                  <app-icon [name]="step.icon" size="sm" />
                }
              </div>
              
              <!-- Labels -->
              <div class="step-labels">
                <p class="step-title" [class.active]="currentStep === i">
                  {{ step.label }}
                </p>
                @if (step.description) {
                  <p class="step-description">{{ step.description }}</p>
                }
              </div>
            </div>
            
            <!-- Connector Line -->
            @if (i < steps.length - 1) {
              <div class="step-connector">
                <div 
                  class="connector-line"
                  [class.completed]="currentStep > i"
                ></div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .stepper-container {
      width: 100%;
      padding: 1.25rem;
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
    }

    .steps-wrapper {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .step-item {
      display: flex;
      align-items: flex-start;
      flex: 0 0 auto;
    }

    .step-item.flex-1 {
      flex: 1;
    }

    .step-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      min-width: 100px;
    }

    .step-circle {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .step-circle.completed {
      background: #BFC621;
      color: white;
      border-color: #BFC621;
    }

    .step-circle.active {
      background: rgba(191, 198, 33, 0.2);
      border-color: #BFC621;
      color: #BFC621;
    }

    .step-circle.pending {
      background: #f3f4f6;
      color: #9ca3af;
    }

    .step-labels {
      text-align: center;
      max-width: 140px;
    }

    .step-title {
      font-size: 0.75rem;
      font-weight: 600;
      color: #9ca3af;
      margin: 0;
      transition: color 0.2s;
    }

    .step-title.active {
      color: #1f2937;
    }

    .step-description {
      font-size: 0.65rem;
      color: #9ca3af;
      margin: 0.25rem 0 0 0;
    }

    .step-connector {
      flex: 1;
      display: flex;
      align-items: center;
      padding-top: 1.25rem;
      margin: 0 0.75rem;
    }

    .connector-line {
      width: 100%;
      height: 2px;
      background: #e5e7eb;
      border-radius: 1px;
      transition: background 0.3s;
    }

    .connector-line.completed {
      background: #BFC621;
    }
  `]
})
export class StepperComponent {
  @Input() steps: Step[] = [];
  @Input() currentStep = 0;
  @Output() stepClick = new EventEmitter<number>();

  onStepClick(index: number): void {
    if (index <= this.currentStep) {
      this.stepClick.emit(index);
    }
  }
}
