import { Component, Input, Output, EventEmitter, ContentChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { LoaderComponent } from '../loader/loader.component';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface TableColumn<T = any> {
  key: string;
  label: string;
  render?: (value: any, row: T) => string;
  type?: 'text' | 'date' | 'boolean' | 'badge' | 'actions' | 'custom';
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction<T = any> {
  label: string;
  icon?: IconName;
  action: (row: T) => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'success';
  condition?: (row: T) => boolean;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, EmptyStateComponent, LoaderComponent, IconComponent],
  template: `
    <div class="table-container">
      @if (loading) {
        <app-loader />
      } @else if (data.length === 0) {
        <app-empty-state 
          [message]="emptyMessage"
          [icon]="emptyIcon"
        />
      } @else {
        <table class="data-table" [class.compact]="compact">
          <thead>
            <tr>
              @for (col of columns; track col.key) {
                <th 
                  [style.width]="col.width"
                  [style.text-align]="col.align || 'left'"
                  [class.sortable]="col.sortable"
                  (click)="col.sortable && onSort(col.key)"
                >
                  {{ col.label }}
                  @if (col.sortable && sortKey === col.key) {
                    <app-icon 
                      [name]="sortDirection === 'asc' ? 'chevron-up' : 'chevron-down'" 
                      size="sm" 
                      class="sort-icon"
                    />
                  }
                </th>
              }
              @if (actions.length > 0) {
                <th class="actions-header">Acciones</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of data; track trackByFn ? trackByFn(row) : $index) {
              <tr [class.selected]="selectedId === getId(row)">
                @for (col of columns; track col.key) {
                  <td [style.text-align]="col.align || 'left'">
                    @switch (col.type) {
                      @case ('boolean') {
                        <span class="boolean-value">
                          {{ getValue(row, col.key) ? 'Sí' : 'No' }}
                        </span>
                      }
                      @case ('badge') {
                        <app-status-badge 
                          [status]="getValue(row, col.key)"
                          [trueLabel]="col.render?.(getValue(row, col.key), row) || 'Activo'"
                          [falseLabel]="'Inactivo'"
                        />
                      }
                      @case ('date') {
                        {{ formatDate(getValue(row, col.key)) }}
                      }
                      @case ('custom') {
                        <ng-content [select]="'[slot=cell-' + col.key + ']'" />
                      }
                      @default {
                        {{ col.render ? col.render(getValue(row, col.key), row) : getValue(row, col.key) }}
                      }
                    }
                  </td>
                }
                @if (actions.length > 0) {
                  <td class="actions-cell">
                    @for (action of getVisibleActions(row); track action.label) {
                      <button
                        class="action-btn"
                        [class]="'btn-' + (action.variant || 'secondary')"
                        (click)="action.action(row)"
                        [title]="action.label"
                      >
                        @if (action.icon) {
                          <app-icon [name]="action.icon" size="sm" />
                        } @else {
                          {{ action.label }}
                        }
                      </button>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      }
      
      @if (showPagination && data.length > 0) {
        <div class="pagination">
          <span class="pagination-info">
            Mostrando {{ data.length }} registros
          </span>
        </div>
      }
    </div>
  `,
  styles: [`
    .table-container {
      width: 100%;
      overflow-x: auto;
    }
    
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }
    
    .data-table.compact {
      font-size: 0.8rem;
    }
    
    .data-table th {
      background: #f8f9fa;
      padding: 12px 16px;
      text-align: left;
      font-weight: 600;
      color: #495057;
      border-bottom: 2px solid #dee2e6;
      white-space: nowrap;
    }
    
    .data-table th.sortable {
      cursor: pointer;
      user-select: none;
    }
    
    .data-table th.sortable:hover {
      background: #e9ecef;
    }
    
    .sort-icon {
      margin-left: 4px;
      color: #0d6efd;
    }
    
    .data-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #dee2e6;
      color: #212529;
    }
    
    .data-table tbody tr:hover {
      background: #f8f9fa;
    }
    
    .data-table tbody tr.selected {
      background: #e7f1ff;
    }
    
    .actions-header,
    .actions-cell {
      text-align: center !important;
      width: 150px;
    }
    
    .actions-cell {
      white-space: nowrap;
    }
    
    .action-btn {
      padding: 4px 8px;
      margin: 0 2px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.8rem;
      transition: all 0.2s;
    }
    
    .btn-primary { background: #0d6efd; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    .btn-danger { background: #dc3545; color: white; }
    .btn-warning { background: #ffc107; color: #212529; }
    .btn-success { background: #198754; color: white; }
    
    .action-btn:hover {
      opacity: 0.8;
      transform: scale(1.05);
    }
    
    .boolean-value {
      font-weight: 500;
    }
    
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 16px;
    }
    
    .pagination-info {
      color: #6c757d;
      font-size: 0.85rem;
    }
  `]
})
export class DataTableComponent<T extends Record<string, any> = any> {
  @Input() columns: TableColumn<T>[] = [];
  @Input() data: T[] = [];
  @Input() actions: TableAction<T>[] = [];
  @Input() loading = false;
  @Input() emptyMessage = 'No hay datos para mostrar';
  @Input() emptyIcon: IconName = 'file-text';
  @Input() showPagination = false;
  @Input() compact = false;
  @Input() selectedId: number | string | null = null;
  @Input() trackByFn?: (row: T) => any;

  @Output() sort = new EventEmitter<{ key: string; direction: 'asc' | 'desc' }>();
  @Output() rowClick = new EventEmitter<T>();

  sortKey = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  getValue(row: T, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  getId(row: T): any {
    const record = row as Record<string, any>;
    return record?.['id'] ?? record?.['Id'] ?? record?.['ID'] ?? null;
  }

  formatDate(value: any): string {
    if (!value) return '-';
    const date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('es-PE');
  }

  onSort(key: string): void {
    if (this.sortKey === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDirection = 'asc';
    }
    this.sort.emit({ key: this.sortKey, direction: this.sortDirection });
  }

  getVisibleActions(row: T): TableAction<T>[] {
    return this.actions.filter(action => !action.condition || action.condition(row));
  }
}
