import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export type PanelSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type PanelPosition = 'left' | 'right';

@Component({
  selector: 'app-slide-panel',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    @if (isOpen) {
      <!-- Backdrop -->
      <div 
        class="panel-backdrop"
        [class.show-backdrop]="showBackdrop"
        (click)="onBackdropClick()"
      ></div>

      <!-- Panel -->
      <div 
        class="slide-panel"
        [class]="'panel-' + position"
        [class]="'size-' + size"
      >
        <!-- Header -->
        @if (showHeader) {
          <div class="panel-header" [style.background]="headerBg">
            <div class="header-content">
              @if (icon) {
                <div class="header-icon" [style.color]="headerIconColor">
                  <app-icon [name]="icon" size="md" />
                </div>
              }
              <div class="header-text">
                <h3 class="panel-title">{{ title }}</h3>
                @if (subtitle) {
                  <p class="panel-subtitle">{{ subtitle }}</p>
                }
              </div>
            </div>
            
            <button 
              class="close-btn"
              (click)="close()"
              title="Cerrar"
            >
              <app-icon name="x" size="md" />
            </button>
          </div>
        }

        <!-- Content -->
        <div class="panel-body" [class.no-padding]="!contentPadding">
          <ng-content></ng-content>
        </div>

        <!-- Footer -->
        @if (showFooter) {
          <div class="panel-footer">
            <ng-content select="[panel-footer]"></ng-content>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .panel-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.2);
      backdrop-filter: blur(4px);
      z-index: 40;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .slide-panel {
      position: fixed;
      top: 0;
      height: 100vh;
      background: white;
      z-index: 50;
      display: flex;
      flex-direction: column;
      box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
      animation: slideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .slide-panel.panel-right {
      right: 0;
      animation-name: slideInRight;
    }

    .slide-panel.panel-left {
      left: 0;
      animation-name: slideInLeft;
    }

    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideInLeft {
      from {
        transform: translateX(-100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    /* Sizes */
    .slide-panel.size-sm { width: 320px; }
    .slide-panel.size-md { width: 420px; }
    .slide-panel.size-lg { width: 520px; }
    .slide-panel.size-xl { width: 640px; }
    .slide-panel.size-full { width: 100vw; }

    /* Header */
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem;
      border-bottom: 1px solid #e5e7eb;
      flex-shrink: 0;
      background: #1e3a5f;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
      min-width: 0;
    }

    .header-icon {
      color: #BFC621;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .header-text {
      flex: 1;
      min-width: 0;
    }

    .panel-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: white;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .panel-subtitle {
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.7);
      margin: 0.25rem 0 0 0;
    }

    .close-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border: none;
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      color: white;
    }

    /* Body */
    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
    }

    .panel-body.no-padding {
      padding: 0;
    }

    /* Footer */
    .panel-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.75rem;
      flex-shrink: 0;
      background: white;
    }
  `]
})
export class SlidePanelComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() icon?: string;
  @Input() size: PanelSize = 'md';
  @Input() position: PanelPosition = 'right';
  @Input() showHeader = true;
  @Input() showFooter = true;
  @Input() showBackdrop = true;
  @Input() closeOnBackdrop = true;
  @Input() closeOnEscape = true;
  @Input() contentPadding = true;
  @Input() headerBg = '#1e3a5f';
  @Input() headerIconColor = '#BFC621';

  @Output() closed = new EventEmitter<void>();
  @Output() opened = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscapePress(): void {
    if (this.isOpen && this.closeOnEscape) {
      this.close();
    }
  }

  open(): void {
    this.isOpen = true;
    this.opened.emit();
  }

  close(): void {
    this.isOpen = false;
    this.closed.emit();
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop) {
      this.close();
    }
  }
}
