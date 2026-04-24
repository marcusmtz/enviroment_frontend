import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icons';

export type ScheduleType = 'teoria' | 'practica' | 'laboratorio' | 'taller';

export interface ScheduleEntry {
  id: string;
  day: string;
  timeStart: string;
  timeEnd: string;
  subject: string;
  subjectCode?: string;
  room: string;
  professor: string;
  career: string;
  faculty?: string;
  cycle?: number;
  group?: string;
  type: ScheduleType;
  isNew?: boolean;
  hasConflict?: boolean;
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface ScheduleConfig {
  days: string[];
  timeSlots: TimeSlot[];
  readonly?: boolean;
  showConflicts?: boolean;
  allowDragDrop?: boolean;
  showTypeLegend?: boolean;
}

@Component({
  selector: 'app-schedule-grid',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="schedule-grid-container">
      <!-- Legend -->
      @if (config.showTypeLegend !== false) {
        <div class="grid-legend">
          <div class="legend-items">
            @for (item of legendItems; track item.type) {
              <div class="legend-item">
                <span class="legend-dot" [style.background-color]="item.color"></span>
                <span class="legend-label">{{ item.label }}</span>
              </div>
            }
            <div class="legend-item">
              <span class="legend-dot" style="background-color: #ef4444;"></span>
              <span class="legend-label">Conflicto</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background-color: #BFC621;"></span>
              <span class="legend-label">Nuevo</span>
            </div>
          </div>
          @if (!config.readonly) {
            <span class="legend-hint">
              <app-icon name="plus" size="xs" />
              Clic en celda vacía para agregar
            </span>
          }
        </div>
      }

      <!-- Grid -->
      <div class="grid-wrapper">
        <div class="schedule-grid">
          <!-- Header Row -->
          <div class="grid-header">
            <div class="time-header">Hora</div>
            @for (day of config.days; track day) {
              <div class="day-header">{{ getDayLabel(day) }}</div>
            }
          </div>

          <!-- Body -->
          <div class="grid-body">
            @for (slot of config.timeSlots; track slot.start; let rowIdx = $index) {
              <div class="grid-row" [class.alt-row]="rowIdx % 2 === 1">
                <!-- Time Column -->
                <div class="time-cell">
                  {{ slot.start }}
                </div>

                <!-- Day Cells -->
                @for (day of config.days; track day; let colIdx = $index) {
                  <!-- Check if this cell is covered by a rowspan -->
                  @if (!isCoveredBySpan(day, slot.start)) {
                    @let entry = getEntry(day, slot.start);
                    @let rowSpan = getRowSpan(entry);
                    
                    <div 
                      class="schedule-cell"
                      [class.has-entry]="entry"
                      [class.is-new]="entry?.isNew"
                      [class.has-conflict]="entry?.hasConflict"
                      [attr.rowspan]="rowSpan > 1 ? rowSpan : null"
                    >
                      @if (entry) {
                        <!-- Schedule Block -->
                        <div 
                          class="schedule-block"
                          [class]="'type-' + entry.type"
                          [class.has-conflict]="entry.hasConflict"
                          [class.is-new]="entry.isNew"
                          [class.readonly]="config.readonly"
                          (click)="!config.readonly && onEntryClick(entry)"
                        >
                          @if (entry.hasConflict) {
                            <div class="conflict-indicator">
                              <app-icon name="alert-triangle" size="xs" />
                            </div>
                          }
                          @if (entry.isNew && !config.readonly) {
                            <div class="new-indicator"></div>
                          }
                          
                          <p class="block-subject">{{ entry.subject }}</p>
                          <p class="block-time">{{ entry.timeStart }} – {{ entry.timeEnd }}</p>
                          <p class="block-room">
                            <app-icon name="map-pin" size="xs" />
                            {{ entry.room }}
                          </p>
                          <p class="block-professor">
                            {{ getProfessorLastName(entry.professor) }}
                          </p>
                          <span class="block-type">{{ getTypeLabel(entry.type) }}</span>
                          
                          @if (!config.readonly) {
                            <div class="block-overlay">
                              <app-icon name="edit" size="sm" />
                            </div>
                          }
                        </div>
                      } @else if (!config.readonly) {
                        <!-- Empty Cell with Add Button -->
                        <button 
                          class="add-slot-btn"
                          (click)="onAddClick(day, slot)"
                        >
                          <app-icon name="plus" size="sm" />
                        </button>
                      }
                    </div>
                  }
                }
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .schedule-grid-container {
      width: 100%;
      overflow: hidden;
    }

    /* Legend */
    .grid-legend {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
      border-radius: 0.5rem 0.5rem 0 0;
    }

    .legend-items {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .legend-dot {
      width: 0.625rem;
      height: 0.625rem;
      border-radius: 2px;
    }

    .legend-label {
      font-size: 0.625rem;
      font-weight: 600;
      color: #374151;
    }

    .legend-hint {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.625rem;
      color: #9ca3af;
    }

    /* Grid */
    .grid-wrapper {
      overflow-x: auto;
      overflow-y: hidden;
    }

    .schedule-grid {
      display: table;
      width: 100%;
      min-width: 800px;
      border-collapse: collapse;
      background: white;
      border-radius: 0 0 0.5rem 0.5rem;
      border: 1px solid #e5e7eb;
    }

    .grid-header {
      display: table-row;
      background: #1e3a5f;
    }

    .time-header,
    .day-header {
      display: table-cell;
      padding: 0.75rem;
      text-align: center;
      font-size: 0.75rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.8);
      white-space: nowrap;
    }

    .time-header {
      width: 60px;
      background: #1e3a5f;
      position: sticky;
      left: 0;
      z-index: 10;
      color: #9ca3af;
    }

    .day-header {
      min-width: 140px;
    }

    .grid-body {
      display: table-row-group;
    }

    .grid-row {
      display: table-row;
    }

    .grid-row.alt-row {
      background: #f9fafb;
    }

    .time-cell {
      display: table-cell;
      padding: 0.5rem;
      text-align: center;
      font-size: 0.625rem;
      font-weight: 600;
      color: #9ca3af;
      border-right: 1px solid #e5e7eb;
      vertical-align: top;
      background: inherit;
    }

    .schedule-cell {
      display: table-cell;
      padding: 0.25rem;
      min-width: 140px;
      height: 48px;
      border-left: 1px solid #f3f4f6;
      vertical-align: top;
    }

    /* Schedule Block */
    .schedule-block {
      position: relative;
      padding: 0.375rem;
      border-radius: 0.5rem;
      border: 1px solid;
      cursor: pointer;
      transition: all 0.15s;
      height: 100%;
      min-height: 40px;
    }

    .schedule-block:not(.readonly):hover {
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .schedule-block.readonly {
      opacity: 0.8;
      cursor: not-allowed;
    }

    /* Type Colors */
    .schedule-block.type-teoria {
      background: #dbeafe;
      border-color: #93c5fd;
      color: #1e40af;
    }

    .schedule-block.type-practica {
      background: #d1fae5;
      border-color: #6ee7b7;
      color: #065f46;
    }

    .schedule-block.type-laboratorio {
      background: #ede9fe;
      border-color: #c4b5fd;
      color: #5b21b6;
    }

    .schedule-block.type-taller {
      background: #fef3c7;
      border-color: #fcd34d;
      color: #92400e;
    }

    .schedule-block.is-new {
      background: rgba(191, 198, 33, 0.15) !important;
      border-color: rgba(191, 198, 33, 0.4) !important;
      color: #5a6010 !important;
    }

    .schedule-block.has-conflict {
      background: #fee2e2 !important;
      border-color: #fca5a5 !important;
      color: #991b1b !important;
    }

    .conflict-indicator {
      position: absolute;
      top: 0.125rem;
      right: 0.125rem;
      color: #ef4444;
    }

    .new-indicator {
      position: absolute;
      top: 0.125rem;
      right: 0.125rem;
      width: 0.375rem;
      height: 0.375rem;
      border-radius: 50%;
      background: #BFC621;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .block-subject {
      font-size: 0.625rem;
      font-weight: 700;
      margin: 0;
      line-height: 1.2;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .block-time {
      font-size: 0.5rem;
      opacity: 0.7;
      margin: 0.125rem 0 0 0;
    }

    .block-room {
      font-size: 0.5rem;
      opacity: 0.8;
      margin: 0.125rem 0 0 0;
      display: flex;
      align-items: center;
      gap: 0.125rem;
    }

    .block-professor {
      font-size: 0.5rem;
      opacity: 0.7;
      margin: 0.125rem 0 0 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .block-type {
      display: inline-block;
      margin-top: 0.25rem;
      padding: 0.125rem 0.375rem;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 0.125rem;
      font-size: 0.5rem;
      font-weight: 600;
    }

    .block-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 0.5rem;
      opacity: 0;
      transition: opacity 0.15s;
    }

    .schedule-block:hover .block-overlay {
      opacity: 1;
    }

    /* Add Slot Button */
    .add-slot-btn {
      width: 100%;
      height: 100%;
      min-height: 40px;
      border: 1px dashed #d1d5db;
      border-radius: 0.5rem;
      background: transparent;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
      opacity: 0;
    }

    .schedule-cell:hover .add-slot-btn {
      opacity: 1;
      border-color: rgba(191, 198, 33, 0.4);
      color: #BFC621;
      background: rgba(191, 198, 33, 0.05);
    }

    .add-slot-btn:hover {
      background: rgba(191, 198, 33, 0.1) !important;
    }
  `]
})
export class ScheduleGridComponent {
  @Input() entries: ScheduleEntry[] = [];
  @Input() config: ScheduleConfig = {
    days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    timeSlots: [],
    readonly: false,
    showConflicts: true,
    allowDragDrop: false,
    showTypeLegend: true
  };

  @Output() entryClick = new EventEmitter<ScheduleEntry>();
  @Output() addClick = new EventEmitter<{ day: string; slot: TimeSlot }>();

  legendItems = [
    { type: 'teoria', label: 'Teoría', color: '#93c5fd' },
    { type: 'practica', label: 'Práctica', color: '#6ee7b7' },
    { type: 'laboratorio', label: 'Lab.', color: '#c4b5fd' },
    { type: 'taller', label: 'Taller', color: '#fcd34d' }
  ];

  getDayLabel(day: string): string {
    const labels: Record<string, string> = {
      'Lun': 'Lunes',
      'Mar': 'Martes',
      'Mié': 'Miércoles',
      'Jue': 'Jueves',
      'Vie': 'Viernes',
      'Sáb': 'Sábado',
      'Dom': 'Domingo'
    };
    return labels[day] || day;
  }

  getTypeLabel(type: ScheduleType): string {
    const labels: Record<ScheduleType, string> = {
      teoria: 'Teoría',
      practica: 'Práctica',
      laboratorio: 'Lab.',
      taller: 'Taller'
    };
    return labels[type] || type;
  }

  getProfessorLastName(fullName: string): string {
    const parts = fullName.split(' ');
    return parts[parts.length - 1] || fullName;
  }

  getEntry(day: string, timeStart: string): ScheduleEntry | undefined {
    return this.entries.find(e => e.day === day && e.timeStart === timeStart);
  }

  getRowSpan(entry: ScheduleEntry | undefined): number {
    if (!entry) return 1;
    const startIdx = this.config.timeSlots.findIndex(s => s.start === entry.timeStart);
    const endIdx = this.config.timeSlots.findIndex(s => s.end === entry.timeEnd);
    if (startIdx === -1 || endIdx === -1) return 1;
    return Math.max(1, endIdx - startIdx);
  }

  isCoveredBySpan(day: string, timeStart: string): boolean {
    const entry = this.entries.find(e => e.day === day && e.timeStart < timeStart && e.timeEnd > timeStart);
    return !!entry;
  }

  onEntryClick(entry: ScheduleEntry): void {
    this.entryClick.emit(entry);
  }

  onAddClick(day: string, slot: TimeSlot): void {
    this.addClick.emit({ day, slot });
  }
}
