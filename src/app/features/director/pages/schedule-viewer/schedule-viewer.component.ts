import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ScheduleGridComponent, ScheduleEntry, TimeSlot, ScheduleConfig } from '../../../../shared/components/schedule-grid/schedule-grid.component';
import { FilterPanelComponent, FilterGroup, FilterValue } from '../../../../shared/components/filter-panel/filter-panel.component';
import { SlidePanelComponent, PanelSize } from '../../../../shared/components/slide-panel/slide-panel.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';

interface CourseDef {
  name: string;
  code: string;
  professor: string;
  type: 'teoria' | 'practica' | 'laboratorio' | 'taller';
}

@Component({
  selector: 'app-schedule-viewer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeaderComponent,
    ScheduleGridComponent,
    FilterPanelComponent,
    SlidePanelComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent
  ],
  template: `
    <div class="schedule-viewer">
      <app-page-header
        title="Horarios"
        subtitle="Visualiza, edita y agrega clases por carrera, ciclo y grupo"
      >
        <div class="header-actions">
          @if (hasPendingChanges()) {
            <button class="btn-primary" (click)="showSaveModal.set(true)">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>
              Guardar {{ pendingChangesCount() }} cambio{{ pendingChangesCount() > 1 ? 's' : '' }}
            </button>
          }
          
          @if (!isPublished() && filteredSchedules().length > 0) {
            <button class="btn-success" (click)="showPublishConfirm.set(true)">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              Publicar Ahora
            </button>
          }
          
          @if (isPublished()) {
            <div class="published-status">
              <span class="status-badge">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                Publicado
              </span>
              <button class="btn-secondary" (click)="unpublish()">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Despublicar
              </button>
            </div>
          }
          
          <button 
            class="btn-conflicts" 
            (click)="showConflictsPanel.set(true)"
            [class.has-conflicts]="unresolvedConflicts().length > 0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
            {{ unresolvedConflicts().length }} Conflictos
          </button>
        </div>
      </app-page-header>

      <div class="content-grid">
        <!-- Main Content -->
        <div class="main-content">
          <!-- Filters Panel -->
          <app-filter-panel
            [filterGroups]="filterGroups"
            [filters]="filters()"
            [resultsCount]="filteredSchedules().length"
            (filtersChange)="onFiltersChange($event)"
            (clear)="onClearFilters()"
          />

          <!-- Info Message -->
          @if (filteredSchedules().length === 0 && !isPublished()) {
            <div class="info-message">
              <div class="info-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </div>
              <p>Este grupo no tiene clases aún. Haz clic en cualquier celda vacía para agregar una clase manualmente.</p>
            </div>
          }

          <!-- Schedule Grid -->
          <app-schedule-grid
            [entries]="filteredSchedules()"
            [config]="scheduleConfig"
            (entryClick)="onEntryClick($event)"
            (addClick)="onAddClick($event.day, $event.slot)"
          />
        </div>

        <!-- Sidebar -->
        <div class="sidebar">
          <!-- Stats -->
          <app-stat-card
            [value]="filteredSchedules().length"
            [label]="'Clases programadas'"
            [icon]="'book-open'"
            [iconBgColor]="'rgba(191, 198, 33, 0.1)'"
            [iconColor]="'#BFC621'"
            [compact]="true"
          />

          <!-- Status -->
          <div class="status-card">
            <div class="status-header">
              <span>Estado</span>
              @if (isPublished()) {
                <app-badge [variant]="'success'" [size]="'xs'" [dot]="true">
                  Publicado
                </app-badge>
              } @else {
                <app-badge [variant]="'warning'" [size]="'xs'" [dot]="true">
                  Borrador
                </app-badge>
              }
            </div>
          </div>

          <!-- Quick Info -->
          <div class="quick-info">
            <h4>Resumen</h4>
            <div class="info-row">
              <span>Facultad</span>
              <strong>{{ selectedFaculty() || 'Todas' }}</strong>
            </div>
            <div class="info-row">
              <span>Carrera</span>
              <strong>{{ selectedCareer() || 'Todas' }}</strong>
            </div>
            <div class="info-row">
              <span>Ciclo</span>
              <strong>{{ filters()['cycle'] || 'Todos' }}</strong>
            </div>
            <div class="info-row">
              <span>Grupo</span>
              <strong>{{ filters()['group'] || 'Todos' }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Slide Panel -->
    <app-slide-panel
      [isOpen]="editingEntry() !== null"
      [title]="'Editar Bloque'"
      [icon]="'edit'"
      [size]="'md'"
      (closed)="closeEditPanel()"
    >
      @if (editingEntry()) {
        <div class="edit-panel-content">
          <!-- Conflict Warning -->
          @if (conflictWarning()) {
            <div class="conflict-alert">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              <p>{{ conflictWarning() }}</p>
            </div>
          }

          <div class="form-group">
            <label>Curso</label>
            <input type="text" [value]="editingEntry()!.subject" disabled class="form-input" />
          </div>

          <div class="form-group">
            <label>Ambiente / Aula</label>
            <select [(ngModel)]="editData().room" (change)="checkConflicts('room')" class="form-select">
              @for (room of rooms; track room) {
                <option [value]="room">{{ room }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Docente</label>
            <select [(ngModel)]="editData().professor" (change)="checkConflicts('professor')" class="form-select">
              @for (prof of professors; track prof) {
                <option [value]="prof">{{ prof }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Bloque Horario</label>
            <div class="time-inputs">
              <select [(ngModel)]="editData().timeStart" class="form-select">
                @for (slot of timeSlots; track slot) {
                  <option [value]="slot">{{ slot }}</option>
                }
              </select>
              <span>a</span>
              <select [(ngModel)]="editData().timeEnd" class="form-select">
                @for (slot of timeSlots; track slot) {
                  <option [value]="slot">{{ slot }}</option>
                }
              </select>
            </div>
          </div>
        </div>

        <div panel-footer class="panel-footer-actions">
          <button class="btn-secondary" (click)="closeEditPanel()">Cancelar</button>
          <button 
            class="btn-primary" 
            (click)="saveEdit()"
            [disabled]="conflictWarning() !== null"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>
            Guardar Cambios
          </button>
        </div>
      }
    </app-slide-panel>

    <!-- Add Slide Panel -->
    <app-slide-panel
      [isOpen]="addingCell() !== null"
      [title]="'Agregar Clase'"
      [icon]="'plus'"
      [size]="'md'"
      (closed)="closeAddPanel()"
    >
      @if (addingCell()) {
        <div class="edit-panel-content">
          <!-- Conflict Warnings -->
          @for (warning of addConflictWarnings(); track $index) {
            <div class="conflict-alert">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              <p>{{ warning }}</p>
            </div>
          }

          <div class="form-group">
            <label>Curso *</label>
            <select [(ngModel)]="addData().subject" (change)="onCourseSelect()" class="form-select">
              <option value="">Seleccionar curso...</option>
              @for (course of availableCourses(); track course.code) {
                <option [value]="course.name">{{ course.name }} — {{ course.code }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Tipo de clase</label>
            <div class="type-buttons">
              @for (type of ['teoria', 'practica', 'laboratorio', 'taller']; track type) {
                <button 
                  [class.active]="addData().type === type"
                  (click)="addData().type = type"
                  class="type-btn"
                >
                  {{ getTypeLabel(type) }}
                </button>
              }
            </div>
          </div>

          <div class="form-group">
            <label>Docente *</label>
            <select [(ngModel)]="addData().professor" (change)="checkAddConflicts()" class="form-select">
              <option value="">Seleccionar docente...</option>
              @for (prof of professors; track prof) {
                <option [value]="prof">{{ prof }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Ambiente / Aula *</label>
            <select [(ngModel)]="addData().room" (change)="checkAddConflicts()" class="form-select">
              <option value="">Seleccionar ambiente...</option>
              @for (room of rooms; track room) {
                <option [value]="room">{{ room }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Horario</label>
            <div class="time-display">
              <span>{{ addingCell()!.timeStart }}</span>
              <span>a</span>
              <span>{{ addingCell()!.timeEnd }}</span>
            </div>
          </div>
        </div>

        <div panel-footer class="panel-footer-actions">
          <button class="btn-secondary" (click)="closeAddPanel()">Cancelar</button>
          <button 
            class="btn-primary" 
            (click)="saveAdd()"
            [disabled]="addConflictWarnings().length > 0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            Agregar Clase
          </button>
        </div>
      }
    </app-slide-panel>

    <!-- Conflicts Panel -->
    <app-slide-panel
      [isOpen]="showConflictsPanel()"
      [title]="'Conflictos'"
      [icon]="'alert-triangle'"
      [size]="'sm'"
      (closed)="showConflictsPanel.set(false)"
    >
      <div class="conflicts-list">
        @for (conflict of unresolvedConflicts(); track conflict.id) {
          <div class="conflict-item">
            <p class="conflict-title">{{ conflict.description }}</p>
            <p class="conflict-meta">{{ conflict.day }} · {{ conflict.timeSlot }}</p>
            <p class="conflict-suggestion">{{ conflict.suggestion }}</p>
          </div>
        }
        
        @if (unresolvedConflicts().length === 0) {
          <div class="no-conflicts">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
            <p>Sin conflictos pendientes</p>
          </div>
        }
      </div>
    </app-slide-panel>

    <!-- Save Modal -->
    <app-modal
      [isOpen]="showSaveModal()"
      [title]="'Guardar cambios'"
      [size]="'sm'"
      (closed)="showSaveModal.set(false)"
    >
      <div class="save-modal-content">
        <p>¿Deseas guardar los {{ pendingChangesCount() }} cambios realizados?</p>
        <p class="modal-hint">Los cambios se guardarán como borrador hasta que publiques el horario.</p>
      </div>
      <div modal-footer class="modal-footer-actions">
        <button class="btn-secondary" (click)="showSaveModal.set(false)">Cancelar</button>
        <button class="btn-primary" (click)="saveChanges()">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>
          Guardar
        </button>
      </div>
    </app-modal>

    <!-- Publish Confirm Modal -->
    <app-modal
      [isOpen]="showPublishConfirm()"
      [title]="'Publicar horario'"
      [size]="'sm'"
      (closed)="showPublishConfirm.set(false)"
    >
      <div class="save-modal-content">
        <p>¿Estás seguro de publicar el horario de {{ selectedCareer() || 'esta carrera' }}?</p>
        <p class="modal-hint">Una vez publicado, el horario será visible para todos los usuarios.</p>
      </div>
      <div modal-footer class="modal-footer-actions">
        <button class="btn-secondary" (click)="showPublishConfirm.set(false)">Cancelar</button>
        <button class="btn-success" (click)="publish()">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          Sí, Publicar
        </button>
      </div>
    </app-modal>
  `,
  styles: [`
    .schedule-viewer {
      padding: 1.5rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: #BFC621;
      color: white;
      border: none;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary:hover:not(:disabled) {
      background: #a8b01c;
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-success {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-success:hover {
      background: #059669;
    }

    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: white;
      color: #6b7280;
      border: 1px solid #e5e7eb;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-secondary:hover {
      background: #f9fafb;
    }

    .btn-conflicts {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: white;
      color: #6b7280;
      border: 1px solid #e5e7eb;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-conflicts:hover {
      background: #f9fafb;
    }

    .btn-conflicts.has-conflicts {
      background: #fef3c7;
      border-color: #fcd34d;
      color: #b45309;
    }

    .published-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.5rem 0.75rem;
      background: #d1fae5;
      border: 1px solid #6ee7b7;
      border-radius: 0.75rem;
      color: #047857;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 280px;
      gap: 1.5rem;
      margin-top: 1.5rem;
    }

    @media (max-width: 1024px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    .main-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .info-message {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: rgba(30, 58, 95, 0.05);
      border: 1px solid rgba(30, 58, 95, 0.15);
      border-radius: 0.75rem;
      color: #1e3a5f;
    }

    .info-icon {
      width: 2.25rem;
      height: 2.25rem;
      background: rgba(30, 58, 95, 0.1);
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .status-card {
      background: white;
      border-radius: 0.75rem;
      border: 1px solid #e5e7eb;
      padding: 1rem;
    }

    .status-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .status-header span:first-child {
      font-size: 0.875rem;
      color: #6b7280;
    }

    .quick-info {
      background: white;
      border-radius: 0.75rem;
      border: 1px solid #e5e7eb;
      padding: 1rem;
    }

    .quick-info h4 {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin: 0 0 0.75rem 0;
    }

    .info-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.5rem 0;
      border-bottom: 1px solid #f3f4f6;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-row span {
      font-size: 0.875rem;
      color: #6b7280;
    }

    .info-row strong {
      font-size: 0.875rem;
      color: #374151;
    }

    /* Panel Styles */
    .edit-panel-content {
      padding: 1rem 0;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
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

    .form-input,
    .form-select {
      width: 100%;
      background: #f9fafb;
      border: 1px solid #d1d5db;
      border-radius: 0.75rem;
      padding: 0.625rem 0.875rem;
      font-size: 0.875rem;
      color: #374151;
      transition: all 0.2s;
    }

    .form-input:focus,
    .form-select:focus {
      outline: none;
      border-color: #BFC621;
      box-shadow: 0 0 0 3px rgba(191, 198, 33, 0.1);
    }

    .form-input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .time-inputs {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 0.5rem;
    }

    .time-display {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 0.625rem;
      background: #f9fafb;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      color: #374151;
    }

    .type-buttons {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
    }

    .type-btn {
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 0.625rem;
      background: #f9fafb;
      color: #6b7280;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .type-btn.active {
      background: #1e3a5f;
      border-color: #1e3a5f;
      color: white;
    }

    .conflict-alert {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      padding: 0.75rem;
      background: #fee2e2;
      border: 1px solid #fca5a5;
      border-radius: 0.75rem;
      color: #b91c1c;
      margin-bottom: 1rem;
    }

    .conflict-alert svg {
      flex-shrink: 0;
      color: #ef4444;
    }

    .conflict-alert p {
      font-size: 0.875rem;
      margin: 0;
    }

    .panel-footer-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }

    .modal-footer-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }

    .save-modal-content {
      padding: 0.5rem;
    }

    .save-modal-content p {
      font-size: 0.875rem;
      color: #374151;
      margin: 0 0 0.5rem 0;
    }

    .modal-hint {
      font-size: 0.75rem;
      color: #6b7280;
    }

    /* Conflicts Panel */
    .conflicts-list {
      padding: 0.5rem 0;
    }

    .conflict-item {
      padding: 1rem;
      background: #fee2e2;
      border: 1px solid #fecaca;
      border-radius: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .conflict-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: #991b1b;
      margin: 0 0 0.25rem 0;
    }

    .conflict-meta {
      font-size: 0.75rem;
      color: #dc2626;
      margin: 0 0 0.5rem 0;
    }

    .conflict-suggestion {
      font-size: 0.75rem;
      color: #991b1b;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 0.5rem;
      padding: 0.5rem;
      margin: 0;
    }

    .no-conflicts {
      text-align: center;
      padding: 3rem 1rem;
      color: #6ee7b7;
    }

    .no-conflicts svg {
      margin-bottom: 0.75rem;
    }

    .no-conflicts p {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0;
    }
  `]
})
export class ScheduleViewerComponent {
  private router = inject(Router);

  // Signals
  schedules = signal<ScheduleEntry[]>([]);
  manualEntries = signal<ScheduleEntry[]>([]);
  publishedGroups = signal<Set<string>>(new Set());
  filters = signal<FilterValue>({});
  editingEntry = signal<ScheduleEntry | null>(null);
  addingCell = signal<{ day: string; timeStart: string; timeEnd: string } | null>(null);
  conflictWarning = signal<string | null>(null);
  addConflictWarnings = signal<string[]>([]);
  showConflictsPanel = signal(false);
  showSaveModal = signal(false);
  showPublishConfirm = signal(false);
  pendingEdits = signal<Record<string, Partial<ScheduleEntry>>>({});

  // Edit data
  editData = signal<{ room: string; professor: string; timeStart: string; timeEnd: string }>(
    { room: '', professor: '', timeStart: '', timeEnd: '' }
  );

  // Add data
  addData = signal<{ subject: string; professor: string; room: string; type: 'teoria' | 'practica' | 'laboratorio' | 'taller' }>(
    { subject: '', professor: '', room: '', type: 'teoria' }
  );

  // Mock data
  faculties = ['Facultad de Ingeniería y Arquitectura', 'Facultad de Ciencias Humanas', 'Facultad de Salud'];
  careers = [
    { id: '1', name: 'Ingeniería de Sistemas', faculty: 'Facultad de Ingeniería y Arquitectura' },
    { id: '2', name: 'Ingeniería Civil', faculty: 'Facultad de Ingeniería y Arquitectura' },
    { id: '3', name: 'Psicología', faculty: 'Facultad de Ciencias Humanas' },
    { id: '4', name: 'Medicina', faculty: 'Facultad de Salud' }
  ];
  professors = ['Dr. Carlos Mendoza', 'Mg. Ana Torres', 'Dr. Luis Paredes', 'Mg. Carmen Vásquez'];
  rooms = ['Aula 101', 'Aula 102', 'Laboratorio A', 'Laboratorio B'];
  timeSlots = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

  courseCatalog: CourseDef[] = [
    { name: 'Cálculo I', code: 'CAL101', professor: 'Dr. Carlos Mendoza', type: 'teoria' },
    { name: 'Programación I', code: 'INF101', professor: 'Dr. Luis Paredes', type: 'laboratorio' },
    { name: 'Física I', code: 'FIS101', professor: 'Mg. Ana Torres', type: 'teoria' }
  ];

  conflicts = signal([
    { id: 'c1', description: 'Conflicto de aula', day: 'Lunes', timeSlot: '08:00 - 10:00', suggestion: 'Cambiar a Aula 103', affectedEntries: [], status: 'unresolved' }
  ]);

  // Filter Groups
  filterGroups: FilterGroup[] = [
    {
      key: 'faculty',
      label: 'Facultad',
      icon: 'building',
      type: 'select',
      options: [],
      placeholder: 'Todas las facultades'
    },
    {
      key: 'career',
      label: 'Carrera',
      icon: 'graduation-cap',
      type: 'select',
      options: [],
      placeholder: 'Todas las carreras'
    },
    {
      key: 'cycle',
      label: 'Ciclo',
      type: 'select',
      options: Array.from({ length: 10 }, (_, i) => ({ value: (i + 1).toString(), label: `Ciclo ${i + 1}` })),
      placeholder: 'Todos'
    },
    {
      key: 'group',
      label: 'Grupo',
      type: 'select',
      options: ['A', 'B', 'C', 'D'].map(g => ({ value: g, label: `Grupo ${g}` })),
      placeholder: 'Todos'
    }
  ];

  // Schedule Config
  scheduleConfig: ScheduleConfig = {
    days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    timeSlots: this.timeSlots.slice(0, -1).map((start, i) => ({ start, end: this.timeSlots[i + 1] })),
    readonly: false,
    showConflicts: true,
    allowDragDrop: false,
    showTypeLegend: true
  };

  // Computed values
  selectedFaculty = computed(() => this.filters()['faculty']);
  selectedCareer = computed(() => this.filters()['career']);
  selectedCycle = computed(() => parseInt(this.filters()['cycle']) || 1);
  selectedGroup = computed(() => this.filters()['group'] || 'A');
  
  groupKey = computed(() => `${this.selectedCareer()}-${this.selectedCycle()}-${this.selectedGroup()}`);
  isPublished = computed(() => this.publishedGroups().has(this.groupKey()));
  
  allSchedules = computed(() => [...this.schedules(), ...this.manualEntries()]);
  
  filteredSchedules = computed(() => {
    return this.allSchedules().filter(s => {
      if (this.selectedCareer() && s.career !== this.selectedCareer()) return false;
      if (this.selectedFaculty() && s.faculty !== this.selectedFaculty()) return false;
      if (this.filters()['cycle'] && s.cycle !== this.selectedCycle()) return false;
      if (this.filters()['group'] && s.group !== this.selectedGroup()) return false;
      return true;
    });
  });

  unresolvedConflicts = computed(() => this.conflicts().filter(c => c.status === 'unresolved'));
  hasPendingChanges = computed(() => Object.keys(this.pendingEdits()).length > 0);
  pendingChangesCount = computed(() => Object.keys(this.pendingEdits()).length);
  
  availableCourses = computed(() => {
    return this.courseCatalog.filter(c => 
      c.professor.includes(this.filters()['professor'] || '')
    );
  });

  constructor() {
    // Initialize with sample data
    this.schedules.set([
      {
        id: 's1',
        day: 'Lun',
        timeStart: '08:00',
        timeEnd: '10:00',
        subject: 'Cálculo I',
        subjectCode: 'CAL101',
        room: 'Aula 101',
        professor: 'Dr. Carlos Mendoza',
        career: 'Ingeniería de Sistemas',
        faculty: 'Facultad de Ingeniería y Arquitectura',
        cycle: 1,
        group: 'A',
        type: 'teoria'
      },
      {
        id: 's2',
        day: 'Mar',
        timeStart: '10:00',
        timeEnd: '12:00',
        subject: 'Programación I',
        subjectCode: 'INF101',
        room: 'Laboratorio A',
        professor: 'Dr. Luis Paredes',
        career: 'Ingeniería de Sistemas',
        faculty: 'Facultad de Ingeniería y Arquitectura',
        cycle: 1,
        group: 'A',
        type: 'laboratorio'
      }
    ]);
  }

  onFiltersChange(filters: FilterValue): void {
    this.filters.set(filters);
  }

  onClearFilters(): void {
    this.filters.set({});
  }

  onEntryClick(entry: ScheduleEntry): void {
    if (this.isPublished()) return;
    this.editingEntry.set(entry);
    this.editData.set({
      room: entry.room,
      professor: entry.professor,
      timeStart: entry.timeStart,
      timeEnd: entry.timeEnd
    });
    this.conflictWarning.set(null);
  }

  onAddClick(day: string, slot: TimeSlot): void {
    if (this.isPublished()) return;
    this.addingCell.set({ day, timeStart: slot.start, timeEnd: slot.end });
    this.addData.set({ subject: '', professor: '', room: '', type: 'teoria' });
    this.addConflictWarnings.set([]);
  }

  closeEditPanel(): void {
    this.editingEntry.set(null);
    this.conflictWarning.set(null);
  }

  closeAddPanel(): void {
    this.addingCell.set(null);
    this.addConflictWarnings.set([]);
  }

  checkConflicts(field: string): void {
    const entry = this.editingEntry();
    if (!entry) return;

    const data = this.editData();
    let warning: string | null = null;

    if (field === 'room') {
      const occ = this.allSchedules().find(s => 
        s.id !== entry.id && 
        s.room === data.room && 
        s.day === entry.day && 
        s.timeStart === data.timeStart
      );
      if (occ) {
        warning = `⚠ Aula ${data.room} ya está ocupada: ${occ.subject}`;
      }
    }

    if (field === 'professor') {
      const busy = this.allSchedules().find(s => 
        s.id !== entry.id && 
        s.professor === data.professor && 
        s.day === entry.day && 
        s.timeStart === data.timeStart
      );
      if (busy) {
        warning = `⚠ ${data.professor} ya tiene clase: ${busy.subject}`;
      }
    }

    this.conflictWarning.set(warning);
  }

  checkAddConflicts(): void {
    const cell = this.addingCell();
    if (!cell) return;

    const data = this.addData();
    const warnings: string[] = [];

    // Check room conflict
    if (data.room) {
      const occ = this.allSchedules().find(s => 
        s.room === data.room && 
        s.day === cell.day && 
        s.timeStart === cell.timeStart
      );
      if (occ) {
        warnings.push(`⚠ Aula ${data.room} ya está ocupada: ${occ.subject}`);
      }
    }

    // Check professor conflict
    if (data.professor) {
      const busy = this.allSchedules().find(s => 
        s.professor === data.professor && 
        s.day === cell.day && 
        s.timeStart === cell.timeStart
      );
      if (busy) {
        warnings.push(`⚠ ${data.professor} ya tiene clase: ${busy.subject}`);
      }
    }

    this.addConflictWarnings.set(warnings);
  }

  onCourseSelect(): void {
    const course = this.courseCatalog.find(c => c.name === this.addData().subject);
    if (course) {
      this.addData.update(data => ({ 
        ...data, 
        professor: course.professor,
        type: course.type
      }));
    }
    this.checkAddConflicts();
  }

  saveEdit(): void {
    const entry = this.editingEntry();
    if (!entry || this.conflictWarning()) return;

    const data = this.editData();
    this.pendingEdits.update(edits => ({
      ...edits,
      [entry.id]: { room: data.room, professor: data.professor, timeStart: data.timeStart, timeEnd: data.timeEnd }
    }));

    // Update schedule
    this.schedules.update(schedules => 
      schedules.map(s => s.id === entry.id ? { ...s, ...data } : s)
    );

    this.closeEditPanel();
  }

  saveAdd(): void {
    const cell = this.addingCell();
    if (!cell || this.addConflictWarnings().length > 0) return;

    const data = this.addData();
    if (!data.subject || !data.room || !data.professor) return;

    const newEntry: ScheduleEntry = {
      id: `manual-${Date.now()}`,
      day: cell.day,
      timeStart: cell.timeStart,
      timeEnd: cell.timeEnd,
      subject: data.subject,
      subjectCode: 'MAN',
      room: data.room,
      professor: data.professor,
      career: this.selectedCareer() || 'General',
      faculty: this.selectedFaculty() || 'General',
      cycle: this.selectedCycle(),
      group: this.selectedGroup(),
      type: data.type,
      isNew: true
    };

    this.manualEntries.update(entries => [...entries, newEntry]);
    this.closeAddPanel();
  }

  saveChanges(): void {
    // Save changes to backend
    this.pendingEdits.set({});
    this.showSaveModal.set(false);
  }

  publish(): void {
    this.publishedGroups.update(groups => {
      const newGroups = new Set(groups);
      newGroups.add(this.groupKey());
      return newGroups;
    });
    this.showPublishConfirm.set(false);
  }

  unpublish(): void {
    this.publishedGroups.update(groups => {
      const newGroups = new Set(groups);
      newGroups.delete(this.groupKey());
      return newGroups;
    });
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      teoria: 'Teoría',
      practica: 'Práctica',
      laboratorio: 'Lab.',
      taller: 'Taller'
    };
    return labels[type] || type;
  }
}
