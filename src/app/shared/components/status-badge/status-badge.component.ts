import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      class="badge"
      [class.active]="isActive"
      [class.inactive]="!isActive"
      [class.badge-sm]="size === 'sm'"
      [class.badge-lg]="size === 'lg'"
    >
      @if (showIcon) {
        <span class="dot"></span>
      }
      {{ label }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      white-space: nowrap;
    }
    
    .badge-sm {
      padding: 2px 8px;
      font-size: 0.7rem;
    }
    
    .badge-lg {
      padding: 6px 14px;
      font-size: 0.9rem;
    }
    
    .badge.active {
      background: #d1e7dd;
      color: #0a3622;
    }
    
    .badge.inactive {
      background: #f8d7da;
      color: #58151c;
    }
    
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    
    .badge.active .dot {
      background: #198754;
    }
    
    .badge.inactive .dot {
      background: #dc3545;
    }
  `]
})
export class StatusBadgeComponent {
  /** Valor booleano para determinar el estado */
  @Input() status: boolean | string | null = false;
  
  /** Label personalizado cuando es true/active */
  @Input() trueLabel = 'Activo';
  
  /** Label personalizado cuando es false/inactive */
  @Input() falseLabel = 'Inactivo';
  
  /** Mostrar punto indicador */
  @Input() showIcon = true;
  
  /** Tamaño del badge: 'sm' | 'md' | 'lg' */
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  get isActive(): boolean {
    if (typeof this.status === 'boolean') return this.status;
    if (typeof this.status === 'string') {
      const lower = this.status.toLowerCase();
      return lower === 'true' || lower === '1' || lower === 'active' || lower === 'activo' || lower === 'enabled';
    }
    return !!this.status;
  }

  get label(): string {
    return this.isActive ? this.trueLabel : this.falseLabel;
  }
}
