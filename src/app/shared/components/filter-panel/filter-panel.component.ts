import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export interface FilterOption {
  value: string | number;
  label: string;
}

export interface FilterGroup {
  key: string;
  label: string;
  icon?: IconName;
  type: 'select' | 'multiselect' | 'date' | 'text' | 'number';
  options?: FilterOption[];
  placeholder?: string;
  min?: number;
  max?: number;
}

export interface FilterValue {
  [key: string]: any;
}

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="filter-panel">
      <!-- Header -->
      <div class="filter-header">
        <div class="header-title">
          <app-icon name="filter" size="sm" />
          <span>Filtros</span>
        </div>
        @if (hasActiveFilters) {
          <button class="clear-btn" (click)="clearAll()">
            Limpiar
          </button>
        }
      </div>

      <!-- Filters -->
      <div class="filter-content">
        @for (group of filterGroups; track group.key) {
          <div class="filter-group">
            <!-- Label -->
            <label class="filter-label">
              @if (group.icon) {
                <app-icon [name]="group.icon" size="xs" />
              }
              <span>{{ group.label }}</span>
            </label>

            <!-- Select -->
            @switch (group.type) {
              @case ('select') {
                <div class="select-wrapper">
                  <select 
                    [ngModel]="filters[group.key]"
                    (ngModelChange)="onFilterChange(group.key, $event)"
                    class="filter-select"
                  >
                    <option value="">{{ group.placeholder || 'Todos' }}</option>
                    @for (opt of group.options; track opt.value) {
                      <option [value]="opt.value">{{ opt.label }}</option>
                    }
                  </select>
                  <app-icon name="chevron-down" size="sm" class="select-icon" />
                </div>
              }

              @case ('multiselect') {
                <div class="multiselect-wrapper">
                  @for (opt of group.options; track opt.value) {
                    <label class="checkbox-item">
                      <input 
                        type="checkbox"
                        [checked]="isSelected(group.key, opt.value)"
                        (change)="onMultiSelectChange(group.key, opt.value)"
                      />
                      <span class="checkbox-label">{{ opt.label }}</span>
                    </label>
                  }
                </div>
              }

              @case ('text') {
                <div class="text-wrapper">
                  <input 
                    type="text"
                    [ngModel]="filters[group.key]"
                    (ngModelChange)="onFilterChange(group.key, $event)"
                    [placeholder]="group.placeholder || 'Buscar...'"
                    class="filter-input"
                  />
                </div>
              }

              @case ('number') {
                <div class="number-wrapper">
                  <input 
                    type="number"
                    [ngModel]="filters[group.key]"
                    (ngModelChange)="onFilterChange(group.key, $event)"
                    [min]="group.min"
                    [max]="group.max"
                    [placeholder]="group.placeholder || '0'"
                    class="filter-input"
                  />
                </div>
              }
            }
          </div>
        }
      </div>

      <!-- Footer -->
      <div class="filter-footer">
        <span class="results-count">
          {{ resultsCount }} resultado{{ resultsCount !== 1 ? 's' : '' }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    .filter-panel {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .filter-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .header-title app-icon {
      color: #BFC621;
    }

    .clear-btn {
      font-size: 0.75rem;
      color: #6b7280;
      background: none;
      border: none;
      cursor: pointer;
      transition: color 0.2s;
    }

    .clear-btn:hover {
      color: #ef4444;
    }

    .filter-content {
      padding: 1rem 1.25rem;
    }

    .filter-group {
      margin-bottom: 1rem;
    }

    .filter-group:last-child {
      margin-bottom: 0;
    }

    .filter-label {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.025em;
      margin-bottom: 0.5rem;
    }

    .filter-label app-icon {
      color: #BFC621;
    }

    /* Select */
    .select-wrapper {
      position: relative;
    }

    .filter-select {
      width: 100%;
      appearance: none;
      background: #f9fafb;
      border: 1px solid #d1d5db;
      border-radius: 0.75rem;
      padding: 0.625rem 2.5rem 0.625rem 0.875rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
      cursor: pointer;
      transition: all 0.2s;
    }

    .filter-select:focus {
      outline: none;
      border-color: #BFC621;
      box-shadow: 0 0 0 3px rgba(191, 198, 33, 0.1);
    }

    .select-icon {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      color: #9ca3af;
      pointer-events: none;
    }

    /* Multiselect */
    .multiselect-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 0;
      cursor: pointer;
    }

    .checkbox-item input[type="checkbox"] {
      width: 1rem;
      height: 1rem;
      border-radius: 0.25rem;
      border: 1px solid #d1d5db;
      cursor: pointer;
      accent-color: #BFC621;
    }

    .checkbox-label {
      font-size: 0.875rem;
      color: #374151;
      cursor: pointer;
    }

    /* Text/Number Input */
    .text-wrapper,
    .number-wrapper {
      position: relative;
    }

    .filter-input {
      width: 100%;
      background: #f9fafb;
      border: 1px solid #d1d5db;
      border-radius: 0.75rem;
      padding: 0.625rem 0.875rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
      transition: all 0.2s;
    }

    .filter-input:focus {
      outline: none;
      border-color: #BFC621;
      box-shadow: 0 0 0 3px rgba(191, 198, 33, 0.1);
    }

    .filter-input::placeholder {
      color: #9ca3af;
    }

    /* Footer */
    .filter-footer {
      padding: 0.75rem 1.25rem;
      background: #f9fafb;
      border-top: 1px solid #e5e7eb;
      text-align: center;
    }

    .results-count {
      font-size: 0.75rem;
      color: #6b7280;
    }
  `]
})
export class FilterPanelComponent {
  @Input() filterGroups: FilterGroup[] = [];
  @Input() filters: FilterValue = {};
  @Input() resultsCount = 0;

  @Output() filtersChange = new EventEmitter<FilterValue>();
  @Output() clear = new EventEmitter<void>();

  get hasActiveFilters(): boolean {
    return Object.values(this.filters).some(v => 
      v !== '' && v !== null && v !== undefined && 
      !(Array.isArray(v) && v.length === 0)
    );
  }

  onFilterChange(key: string, value: any): void {
    this.filters = { ...this.filters, [key]: value };
    this.filtersChange.emit(this.filters);
  }

  onMultiSelectChange(key: string, value: any): void {
    const current = (this.filters[key] || []) as any[];
    const exists = current.includes(value);
    const updated = exists 
      ? current.filter(v => v !== value)
      : [...current, value];
    this.onFilterChange(key, updated);
  }

  isSelected(key: string, value: any): boolean {
    const current = (this.filters[key] || []) as any[];
    return current.includes(value);
  }

  clearAll(): void {
    this.filters = {};
    this.filtersChange.emit(this.filters);
    this.clear.emit();
  }
}
