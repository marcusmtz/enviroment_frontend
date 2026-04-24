import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface FileItem {
  id: string;
  name: string;
  size: string;
  status: 'queued' | 'uploading' | 'processing' | 'done' | 'error';
  progress?: number;
  errorMessage?: string;
}

@Component({
  selector: 'app-file-list',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="file-list-container">
      <!-- Header -->
      @if (files.length > 0) {
        <div class="file-list-header">
          <div class="header-content">
            <app-icon name="file-text" size="sm" class="header-icon" />
            <span class="header-text">
              {{ files.length }} archivo{{ files.length !== 1 ? 's' : '' }} seleccionado{{ files.length !== 1 ? 's' : '' }}
            </span>
          </div>
          @if (showClearAll) {
            <button class="clear-btn" (click)="onClearAll()">
              Limpiar todo
            </button>
          }
        </div>
      }

      <!-- File Items -->
      <div class="file-items">
        @for (file of files; track file.id) {
          <div class="file-item" [class.has-error]="file.status === 'error'">
            <!-- File Icon -->
            <div class="file-icon" [class]="getFileIconClass(file.status)">
              <app-icon [name]="getFileIcon(file.status)" size="sm" />
            </div>

            <!-- File Info -->
            <div class="file-info">
              <p class="file-name" title="{{ file.name }}">{{ file.name }}</p>
              <p class="file-size">{{ file.size }}</p>
              
              <!-- Progress Bar for uploading/processing -->
              @if (file.status === 'uploading' || file.status === 'processing') {
                <div class="progress-bar">
                  <div 
                    class="progress-fill"
                    [style.width.%]="file.progress || 0"
                  ></div>
                </div>
              }
              
              <!-- Error Message -->
              @if (file.status === 'error' && file.errorMessage) {
                <p class="error-message">{{ file.errorMessage }}</p>
              }
            </div>

            <!-- Status Badge -->
            <div class="file-status">
              <span class="status-badge" [class]="'status-' + file.status">
                {{ getStatusLabel(file.status) }}
              </span>
            </div>

            <!-- Actions -->
            <div class="file-actions">
              <!-- Preview button -->
              @if (showPreview) {
                <button 
                  class="action-btn preview"
                  (click)="onPreview(file)"
                  title="Vista previa"
                >
                  <app-icon name="eye" size="sm" />
                </button>
              }
              
              <!-- Remove button -->
              @if (showRemove && file.status !== 'uploading' && file.status !== 'processing') {
                <button 
                  class="action-btn remove"
                  (click)="onRemove(file)"
                  title="Eliminar"
                >
                  <app-icon name="x" size="sm" />
                </button>
              }
            </div>
          </div>
        }
      </div>

      <!-- Footer Actions -->
      @if (showFooter && files.length > 0) {
        <div class="file-list-footer">
          @if (showAddMore) {
            <button class="add-more-btn" (click)="onAddMore()">
              <app-icon name="plus" size="sm" />
              Agregar más archivos
            </button>
          }
          
          <ng-content select="[footer-actions]"></ng-content>
        </div>
      }

      <!-- Empty State -->
      @if (files.length === 0 && showEmptyState) {
        <div class="empty-state">
          <app-icon name="file-text" size="lg" />
          <p>No hay archivos seleccionados</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .file-list-container {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .file-list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.875rem 1.25rem;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header-icon {
      color: #BFC621;
    }

    .header-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
    }

    .clear-btn {
      font-size: 0.75rem;
      color: #9ca3af;
      background: none;
      border: none;
      cursor: pointer;
      transition: color 0.2s;
    }

    .clear-btn:hover {
      color: #ef4444;
    }

    .file-items {
      max-height: 300px;
      overflow-y: auto;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #f3f4f6;
      transition: background 0.15s;
    }

    .file-item:last-child {
      border-bottom: none;
    }

    .file-item:hover {
      background: #fafafa;
    }

    .file-item.has-error {
      background: #fef2f2;
    }

    .file-icon {
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .file-icon.status-queued {
      background: #dbeafe;
      color: #2563eb;
    }

    .file-icon.status-uploading {
      background: #fef3c7;
      color: #d97706;
    }

    .file-icon.status-processing {
      background: #ede9fe;
      color: #7c3aed;
    }

    .file-icon.status-done {
      background: #d1fae5;
      color: #059669;
    }

    .file-icon.status-error {
      background: #fee2e2;
      color: #dc2626;
    }

    .file-info {
      flex: 1;
      min-width: 0;
    }

    .file-name {
      font-size: 0.875rem;
      font-weight: 500;
      color: #1f2937;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .file-size {
      font-size: 0.75rem;
      color: #6b7280;
      margin: 0.125rem 0 0 0;
    }

    .progress-bar {
      width: 100%;
      height: 0.25rem;
      background: #e5e7eb;
      border-radius: 0.125rem;
      margin-top: 0.5rem;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: #BFC621;
      border-radius: 0.125rem;
      transition: width 0.3s ease;
    }

    .error-message {
      font-size: 0.75rem;
      color: #dc2626;
      margin: 0.25rem 0 0 0;
    }

    .file-status {
      flex-shrink: 0;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.625rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.025em;
    }

    .status-badge.status-queued {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status-badge.status-uploading {
      background: #fef3c7;
      color: #a16207;
    }

    .status-badge.status-processing {
      background: #ede9fe;
      color: #6d28d9;
    }

    .status-badge.status-done {
      background: #d1fae5;
      color: #047857;
    }

    .status-badge.status-error {
      background: #fee2e2;
      color: #991b1b;
    }

    .file-actions {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      flex-shrink: 0;
    }

    .action-btn {
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 0.375rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      cursor: pointer;
      transition: all 0.15s;
    }

    .action-btn.preview {
      background: rgba(191, 198, 33, 0.1);
      color: #BFC621;
    }

    .action-btn.preview:hover {
      background: rgba(191, 198, 33, 0.2);
    }

    .action-btn.remove {
      background: transparent;
      color: #9ca3af;
    }

    .action-btn.remove:hover {
      color: #ef4444;
    }

    .file-list-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      background: #f9fafb;
      border-top: 1px solid #e5e7eb;
    }

    .add-more-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: #BFC621;
      background: none;
      border: none;
      cursor: pointer;
      transition: color 0.2s;
    }

    .add-more-btn:hover {
      color: #a8b01c;
      text-decoration: underline;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      color: #9ca3af;
    }

    .empty-state p {
      margin-top: 0.75rem;
      font-size: 0.875rem;
    }
  `]
})
export class FileListComponent {
  @Input() files: FileItem[] = [];
  @Input() showClearAll = true;
  @Input() showRemove = true;
  @Input() showPreview = true;
  @Input() showFooter = true;
  @Input() showAddMore = true;
  @Input() showEmptyState = false;
  
  @Output() remove = new EventEmitter<FileItem>();
  @Output() preview = new EventEmitter<FileItem>();
  @Output() clearAll = new EventEmitter<void>();
  @Output() addMore = new EventEmitter<void>();

  onRemove(file: FileItem): void {
    this.remove.emit(file);
  }

  onPreview(file: FileItem): void {
    this.preview.emit(file);
  }

  onClearAll(): void {
    this.clearAll.emit();
  }

  onAddMore(): void {
    this.addMore.emit();
  }

  getFileIcon(status: string): IconName {
    switch (status) {
      case 'done': return 'check-circle';
      case 'error': return 'alert-circle';
      case 'uploading':
      case 'processing': return 'loader';
      default: return 'file-text';
    }
  }

  getFileIconClass(status: string): string {
    return `status-${status}`;
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'queued': return 'En cola';
      case 'uploading': return 'Subiendo';
      case 'processing': return 'Procesando';
      case 'done': return 'Completado';
      case 'error': return 'Error';
      default: return status;
    }
  }
}
