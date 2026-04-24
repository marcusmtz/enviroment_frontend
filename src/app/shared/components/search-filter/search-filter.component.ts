import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="search-filter" [class.compact]="compact">
      @if (showSearch) {
        <div class="search-input-wrapper">
          <span class="search-icon">
            <app-icon name="search" size="sm" />
          </span>
          <input
            type="text"
            class="search-input"
            [placeholder]="searchPlaceholder"
            [(ngModel)]="searchTerm"
            (ngModelChange)="onSearchChange($event)"
          />
          @if (searchTerm) {
            <button class="clear-btn" (click)="clearSearch()">
              <app-icon name="x" size="sm" />
            </button>
          }
        </div>
      }
      
      <div class="filter-controls">
        @if (showStatusFilter) {
          <select 
            class="filter-select"
            [(ngModel)]="statusFilter"
            (ngModelChange)="onStatusChange($event)"
          >
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        }

        @if (showBuildingFilter && buildings.length > 0) {
          <select 
            class="filter-select"
            [(ngModel)]="buildingFilterValue"
            (ngModelChange)="onBuildingChange($event)"
          >
            <option [value]="null">Todos los edificios</option>
            @for (building of buildings; track building.id) {
              <option [value]="building.id">{{ building.name }}</option>
            }
          </select>
        }
        
        @if (filters.length > 0) {
          @for (filter of filters; track filter.key) {
            <select 
              class="filter-select"
              [(ngModel)]="filterValues[filter.key]"
              (ngModelChange)="onFilterChange(filter.key, $event)"
            >
              <option value="">{{ filter.label }}</option>
              @for (option of filter.options; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          }
        }
        
        @if (showRefresh) {
          <button class="refresh-btn" (click)="onRefresh()" title="Actualizar">
            <app-icon name="refresh-cw" size="sm" />
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .search-filter {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    
    .search-filter.compact {
      margin-bottom: 8px;
    }
    
    .search-input-wrapper {
      position: relative;
      flex: 1;
      min-width: 200px;
      max-width: 400px;
    }
    
    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.9rem;
      opacity: 0.5;
    }
    
    .search-input {
      width: 100%;
      padding: 10px 36px;
      border: 1px solid #ced4da;
      border-radius: 6px;
      font-size: 0.9rem;
      transition: border-color 0.2s;
    }
    
    .search-input:focus {
      outline: none;
      border-color: #0d6efd;
      box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.1);
    }
    
    .clear-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #6c757d;
      cursor: pointer;
      font-size: 0.8rem;
      padding: 4px;
    }
    
    .clear-btn:hover {
      color: #212529;
    }
    
    .filter-controls {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    
    .filter-select {
      padding: 8px 12px;
      border: 1px solid #ced4da;
      border-radius: 6px;
      font-size: 0.85rem;
      background: white;
      cursor: pointer;
      min-width: 120px;
    }
    
    .filter-select:focus {
      outline: none;
      border-color: #0d6efd;
    }
    
    .refresh-btn {
      padding: 8px 12px;
      background: #f8f9fa;
      border: 1px solid #ced4da;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s;
    }
    
    .refresh-btn:hover {
      background: #e9ecef;
    }
  `]
})
export class SearchFilterComponent implements OnInit, OnDestroy {
  @Input() showSearch = true;
  @Input() showStatusFilter = false;
  @Input() showRefresh = true;
  @Input() searchPlaceholder = 'Buscar...';
  @Input() compact = false;
  @Input() debounceMs = 300;
  
  /** Filtros dinámicos: [{ key: 'category', label: 'Categoría', options: [...] }] */
  @Input() filters: { key: string; label: string; options: { value: string; label: string }[] }[] = [];
  
  /** Filter por edificio */
  @Input() showBuildingFilter = false;
  @Input() buildings: { id: number; name: string }[] = [];
  
  @Output() search = new EventEmitter<string>();
  @Output() statusChange = new EventEmitter<boolean | null>();
  @Output() filterChange = new EventEmitter<{ key: string; value: string }>();
  @Output() refresh = new EventEmitter<void>();
  @Output() buildingChange = new EventEmitter<number | null>();

  searchTerm = '';
  statusFilter = '';
  filterValues: Record<string, string> = {};
  buildingFilterValue: number | null = null;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(this.debounceMs),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.search.emit(term);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.search.emit('');
  }

  onStatusChange(value: string): void {
    const status = value === '' ? null : value === 'true';
    this.statusChange.emit(status);
  }

  onFilterChange(key: string, value: string): void {
    this.filterChange.emit({ key, value });
  }

  onBuildingChange(value: number | null): void {
    this.buildingFilterValue = value;
    this.buildingChange.emit(value);
  }

  onRefresh(): void {
    this.refresh.emit();
  }

  /** Resetea todos los filtros */
  reset(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.filterValues = {};
    this.search.emit('');
    this.statusChange.emit(null);
    this.filterChange.emit({ key: '', value: '' });
  }
}
