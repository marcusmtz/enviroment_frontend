import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="overlay" (click)="onCancel()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog-header">
            <h3>{{ title }}</h3>
          </div>
          <div class="dialog-body">
            <p>{{ message }}</p>
            @if (itemName) {
              <strong class="item-name">{{ itemName }}</strong>
            }
          </div>
          <div class="dialog-footer">
            <button class="btn btn-secondary" (click)="onCancel()">
              {{ cancelLabel }}
            </button>
            <button 
              class="btn"
              [class.btn-danger]="variant === 'danger'"
              [class.btn-warning]="variant === 'warning'"
              [class.btn-primary]="variant === 'primary'"
              [class.btn-success]="variant === 'success'"
              (click)="onConfirm()"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .dialog {
      background: white;
      border-radius: 8px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      animation: slideIn 0.2s ease-out;
    }
    
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .dialog-header {
      padding: 16px 20px;
      border-bottom: 1px solid #dee2e6;
    }
    
    .dialog-header h3 {
      margin: 0;
      font-size: 1.1rem;
      color: #212529;
    }
    
    .dialog-body {
      padding: 20px;
    }
    
    .dialog-body p {
      margin: 0 0 8px 0;
      color: #495057;
    }
    
    .item-name {
      display: block;
      padding: 8px 12px;
      background: #f8f9fa;
      border-radius: 4px;
      color: #212529;
    }
    
    .dialog-footer {
      padding: 16px 20px;
      border-top: 1px solid #dee2e6;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    
    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn-primary {
      background: #0d6efd;
      color: white;
    }
    
    .btn-danger {
      background: #dc3545;
      color: white;
    }
    
    .btn-warning {
      background: #ffc107;
      color: #212529;
    }
    
    .btn-success {
      background: #198754;
      color: white;
    }
    
    .btn:hover {
      opacity: 0.9;
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() isOpen = false;
  @Input() title = 'Confirmar';
  @Input() message = '¿Está seguro de continuar?';
  @Input() itemName?: string;
  @Input() confirmLabel = 'Confirmar';
  @Input() cancelLabel = 'Cancelar';
  @Input() variant: 'primary' | 'danger' | 'warning' | 'success' = 'primary';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
    this.close();
  }

  onCancel(): void {
    this.cancel.emit();
    this.close();
  }

  /** Abre el diálogo programáticamente */
  open(): void {
    this.isOpen = true;
  }

  /** Cierra el diálogo programáticamente */
  close(): void {
    this.isOpen = false;
    this.closed.emit();
  }
}
