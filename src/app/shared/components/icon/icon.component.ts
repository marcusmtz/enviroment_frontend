import { Component, Input, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconService, IconName } from './icons';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      class="icon-wrapper"
      [class.icon-xs]="size === 'xs'"
      [class.icon-sm]="size === 'sm'"
      [class.icon-md]="size === 'md'"
      [class.icon-lg]="size === 'lg'"
      [class.icon-xl]="size === 'xl'"
      [innerHTML]="svgContent()"
    ></span>
  `,
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    
    .icon-wrapper {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
    
    .icon-wrapper ::ng-deep svg {
      width: 1em;
      height: 1em;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linecap: round;
      fill: none;
    }
    
    .icon-xs { font-size: 12px; }
    .icon-sm { font-size: 16px; }
    .icon-md { font-size: 20px; }
    .icon-lg { font-size: 24px; }
    .icon-xl { font-size: 32px; }
  `]
})
export class IconComponent {
  private iconService = inject(IconService);

  /** Nombre del icono de Lucide */
  @Input() name: IconName = 'info';

  /** Tamaño del icono: xs=12px, sm=16px, md=20px, lg=24px, xl=32px */
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';

  /** Color del icono (CSS color value) */
  @Input() set color(value: string | undefined) {
    this._color = value;
  }
  private _color?: string;

  /** Aplica color primario (azul) */
  @Input() primary = false;

  /** Aplica color de éxito (verde) */
  @Input() success = false;

  /** Aplica color de peligro (rojo) */
  @Input() danger = false;

  /** Aplica color de advertencia (amarillo) */
  @Input() warning = false;

  /** Aplica color neutro (gris) */
  @Input() muted = false;

  svgContent = computed(() => {
    const svg = this.iconService.getIcon(this.name);
    return svg;
  });

  get colorStyle(): string {
    if (this._color) return this._color;
    if (this.primary) return 'var(--bs-primary, #0d6efd)';
    if (this.success) return 'var(--bs-success, #198754)';
    if (this.danger) return 'var(--bs-danger, #dc3545)';
    if (this.warning) return 'var(--bs-warning, #ffc107)';
    if (this.muted) return 'var(--bs-secondary, #6c757d)';
    return 'currentColor';
  }
}
