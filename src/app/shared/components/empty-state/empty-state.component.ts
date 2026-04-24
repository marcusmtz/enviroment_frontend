import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="empty-state">
      <div class="icon">
        <app-icon [name]="icon" size="xl" [muted]="true" />
      </div>
      <h3 class="title">{{ title }}</h3>
      <p class="message">{{ message }}</p>
      @if (actionLabel) {
        <button class="action-btn" (click)="onAction()">
          {{ actionLabel }}
        </button>
      }
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }
    
    .icon {
      font-size: 4rem;
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .title {
      font-size: 1.25rem;
      font-weight: 600;
      color: #495057;
      margin: 0 0 8px 0;
    }
    
    .message {
      font-size: 0.95rem;
      color: #6c757d;
      margin: 0 0 24px 0;
      max-width: 400px;
    }
    
    .action-btn {
      padding: 10px 24px;
      background: #0d6efd;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    .action-btn:hover {
      background: #0b5ed7;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon: IconName = 'file-text';
  @Input() title = 'Sin datos';
  @Input() message = 'No hay elementos para mostrar.';
  @Input() actionLabel?: string;
  @Input() actionFn?: () => void;

  onAction(): void {
    this.actionFn?.();
  }
}
