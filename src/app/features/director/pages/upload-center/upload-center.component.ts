import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StepperComponent, Step } from '../../../../shared/components/stepper/stepper.component';
import { FileDropzoneComponent, FileDropEvent } from '../../../../shared/components/file-dropzone/file-dropzone.component';
import { FileListComponent, FileItem } from '../../../../shared/components/file-list/file-list.component';
import { ProgressCardComponent, ProgressStep } from '../../../../shared/components/progress-card/progress-card.component';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../../../shared/components/badge/badge.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AcademicLoadService, UploadRecord, UploadResponse } from '../../../../core/services/academic-load.service';

interface ProcessingResult {
  schedules: number;
  conflicts: number;
}

@Component({
  selector: 'app-upload-center',
  standalone: true,
  imports: [
    CommonModule,
    StepperComponent,
    FileDropzoneComponent,
    FileListComponent,
    ProgressCardComponent,
    StatCardComponent,
    BadgeComponent,
    ModalComponent,
    PageHeaderComponent
  ],
  template: `
    <div class="upload-center">
      <!-- Header -->
      <app-page-header
        title="Carga Académica"
        subtitle="Sube uno o más archivos Excel para generar los horarios"
      >
        <button class="btn-template" (click)="downloadTemplate()">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
          Plantilla Excel
        </button>
      </app-page-header>

      <div class="content-grid">
        <!-- Main Content -->
        <div class="main-content">
          <!-- Stepper -->
          <app-stepper 
            [steps]="steps" 
            [currentStep]="currentStep()"
            class="stepper-wrapper"
          />

          <!-- Stage: Select -->
          @if (stage() === 'select') {
            <div class="stage-select">
              <!-- Dropzone -->
              <app-file-dropzone
                [accept]="'.xlsx,.xls,.csv'"
                [multiple]="true"
                [maxFileSize]="10 * 1024 * 1024"
                [title]="'Arrastra tus archivos Excel'"
                [dropTitle]="'¡Suelta los archivos!'"
                [subtitle]="'Puedes subir múltiples archivos .xlsx, .xls o .csv'"
                [buttonText]="'Seleccionar Archivos'"
                [icon]="'file-spreadsheet'"
                (filesDropped)="onFilesDropped($event)"
              />

              <!-- File List -->
              @if (files().length > 0) {
                <app-file-list
                  [files]="files()"
                  [showClearAll]="true"
                  [showRemove]="true"
                  [showPreview]="true"
                  [showFooter]="true"
                  [showAddMore]="true"
                  (remove)="onRemoveFile($event)"
                  (preview)="onPreviewFile($event)"
                  (clearAll)="onClearAll()"
                  (addMore)="onAddMore()"
                >
                  <div footer-actions class="file-actions-footer">
                    <button 
                      class="btn-primary"
                      (click)="showConfirmModal.set(true)"
                      [disabled]="files().length === 0"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                      Generar Horarios
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </button>
                  </div>
                </app-file-list>
              }

              <!-- Info Card -->
              <div class="info-card">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
                <div>
                  <p class="info-title">Carga Incremental Inteligente</p>
                  <p class="info-text">Puedes cargar múltiples archivos. El algoritmo fusionará la información sin borrar asignaciones anteriores.</p>
                </div>
              </div>
            </div>
          }

          <!-- Stage: Processing -->
          @if (stage() === 'processing') {
            <app-progress-card
              [title]="'Generando horarios...'"
              [subtitle]="processingLabel()"
              [progress]="progress()"
              [progressLabel]="'Progreso total'"
              [icon]="'loader'"
              [steps]="processingSteps"
            />
          }

          <!-- Stage: Done -->
          @if (stage() === 'done' && result()) {
            <div class="result-card">
              <div class="result-content">
                <div class="result-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                </div>
                
                <h3 class="result-title">¡Carga completada!</h3>
                <p class="result-subtitle">{{ files().length }} archivo{{ files().length !== 1 ? 's' : '' }} procesado{{ files().length !== 1 ? 's' : '' }}</p>
                
                <div class="result-stats">
                  <div class="stat-box">
                    <span class="stat-value stat-schedules">{{ result()?.schedules }}</span>
                    <span class="stat-label">Horarios en borrador</span>
                  </div>
                  <div class="stat-box" [class.has-conflicts]="result()!.conflicts > 0">
                    <span class="stat-value" [class]="result()!.conflicts > 0 ? 'stat-conflicts' : 'stat-success'">{{ result()?.conflicts }}</span>
                    <span class="stat-label">Conflictos detectados</span>
                  </div>
                </div>

                <div class="result-info">
                  <p>📋 Los horarios están en <strong>borrador</strong>. Ve a "Horarios" para editarlos y publicarlos cuando estén listos.</p>
                </div>

                <div class="result-actions">
                  <button class="btn-primary" (click)="viewSchedules()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    Ver Horarios
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </button>
                  
                  @if (result()!.conflicts > 0) {
                    <button class="btn-warning" (click)="viewConflicts()">
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                      Ver Conflictos
                    </button>
                  }
                  
                  <button class="btn-secondary" (click)="reset()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
                    Nueva Carga
                  </button>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Sidebar -->
        <div class="sidebar">
          <!-- History -->
          <app-stat-card
            [value]="uploadHistory().length"
            [label]="'Historial de Cargas'"
            [icon]="'clock'"
            [iconBgColor]="'rgba(191, 198, 33, 0.1)'"
            [iconColor]="'#BFC621'"
            [compact]="true"
          />

          <!-- Upload History List -->
          <div class="history-card">
            <div class="history-header">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <h3>Historial de Cargas</h3>
              <span class="badge">{{ uploadHistory().length }}</span>
            </div>
            
            <div class="history-list">
              @for (upload of uploadHistory(); track upload.id) {
                <div class="history-item">
                  <div class="history-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
                  </div>
                  <div class="history-info">
                    <p class="history-name">{{ upload.filename }}</p>
                    <p class="history-date">{{ formatDate(upload.uploadedAt) }}</p>
                    <div class="history-meta">
                      <app-badge [variant]="getStatusVariant(upload.status)" [size]="'xs'" [dot]="true">
                        {{ getStatusLabel(upload.status) }}
                      </app-badge>
                      @if (upload.schedulesGenerated) {
                        <span class="history-count">{{ upload.schedulesGenerated }} horarios</span>
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Summary Stats -->
          <div class="summary-card">
            <p class="summary-title">Resumen Global</p>
            <div class="summary-stats">
              <div class="summary-row">
                <span>Total horarios activos</span>
                <strong>294</strong>
              </div>
              <div class="summary-row">
                <span>Carreras programadas</span>
                <strong>6</strong>
              </div>
              <div class="summary-row">
                <span>Horarios en borrador</span>
                <strong class="text-warning">147</strong>
              </div>
              <div class="summary-row">
                <span>Conflictos sin resolver</span>
                <strong class="text-danger">3</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Modal -->
    <app-modal
      [isOpen]="showConfirmModal()"
      [title]="'Confirmar carga'"
      [size]="'sm'"
      (closed)="showConfirmModal.set(false)"
    >
      <div class="confirm-modal-content">
        <div class="confirm-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 13v8"/><path d="m16 17-4-4-4 4"/></svg>
        </div>
        <h3>¿Estás segura de subir {{ files().length }} archivo{{ files().length !== 1 ? 's' : '' }}?</h3>
        <p>Este proceso puede tomar unos segundos.</p>
        
        <div class="confirm-files">
          @for (file of files(); track file.id) {
            <div class="confirm-file">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ file.size }}</span>
            </div>
          }
        </div>
        
        <div class="confirm-actions" modal-footer>
          <button class="btn-secondary" (click)="showConfirmModal.set(false)">Cancelar</button>
          <button class="btn-primary" (click)="startProcessing()">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            Sí, subir
          </button>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    .upload-center {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .btn-template {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 0.75rem;
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-template:hover {
      background: #f9fafb;
    }

    .btn-template svg {
      color: #BFC621;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 320px;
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

    .stepper-wrapper {
      margin-bottom: 1rem;
    }

    .stage-select {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .file-actions-footer {
      display: flex;
      justify-content: flex-end;
    }

    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1.25rem;
      background: #BFC621;
      color: white;
      border: none;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .btn-primary:hover:not(:disabled) {
      background: #a8b01c;
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1.25rem;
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

    .btn-warning {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: #fef3c7;
      color: #b45309;
      border: 1px solid #fcd34d;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-warning:hover {
      background: #fde68a;
    }

    .info-card {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 1rem;
      background: #eff6ff;
      border: 1px solid #dbeafe;
      border-radius: 0.75rem;
      color: #1e40af;
    }

    .info-card svg {
      flex-shrink: 0;
      color: #3b82f6;
    }

    .info-title {
      font-size: 0.875rem;
      font-weight: 600;
      margin: 0 0 0.25rem 0;
    }

    .info-text {
      font-size: 0.75rem;
      color: #3b82f6;
      margin: 0;
    }

    .result-card {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .result-content {
      padding: 2rem;
      text-align: center;
      background: linear-gradient(135deg, rgba(191, 198, 33, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%);
    }

    .result-icon {
      width: 5rem;
      height: 5rem;
      margin: 0 auto 1rem;
      background: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BFC621;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .result-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 0.25rem 0;
    }

    .result-subtitle {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0 0 1.5rem 0;
    }

    .result-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      max-width: 300px;
      margin: 0 auto 1.5rem;
    }

    .stat-box {
      background: white;
      border-radius: 0.75rem;
      padding: 1rem;
      border: 1px solid #e5e7eb;
    }

    .stat-box.has-conflicts {
      border-color: #fcd34d;
    }

    .stat-value {
      font-size: 1.875rem;
      font-weight: 700;
      display: block;
    }

    .stat-schedules {
      color: #BFC621;
    }

    .stat-success {
      color: #10b981;
    }

    .stat-conflicts {
      color: #f59e0b;
    }

    .stat-label {
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 0.25rem;
    }

    .result-info {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 0.75rem;
      padding: 0.75rem 1rem;
      max-width: 400px;
      margin: 0 auto 1.5rem;
    }

    .result-info p {
      font-size: 0.75rem;
      color: #1e40af;
      margin: 0;
    }

    .result-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .history-card {
      background: white;
      border-radius: 1rem;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .history-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .history-header svg {
      color: #BFC621;
    }

    .history-header h3 {
      flex: 1;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin: 0;
    }

    .badge {
      background: #f3f4f6;
      color: #6b7280;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .history-list {
      max-height: 320px;
      overflow-y: auto;
    }

    .history-item {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f3f4f6;
    }

    .history-item:last-child {
      border-bottom: none;
    }

    .history-icon {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: rgba(191, 198, 33, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BFC621;
      flex-shrink: 0;
    }

    .history-info {
      flex: 1;
      min-width: 0;
    }

    .history-name {
      font-size: 0.75rem;
      font-weight: 600;
      color: #374151;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-date {
      font-size: 0.625rem;
      color: #9ca3af;
      margin: 0.125rem 0 0 0;
    }

    .history-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    .history-count {
      font-size: 0.625rem;
      color: #9ca3af;
    }

    .summary-card {
      background: linear-gradient(135deg, #1e3a5f 0%, #0f2040 100%);
      border-radius: 1rem;
      padding: 1.25rem;
      color: white;
    }

    .summary-title {
      font-size: 0.625rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.6);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin: 0 0 1rem 0;
    }

    .summary-stats {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .summary-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .summary-row span:first-child {
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.8);
    }

    .summary-row strong {
      font-size: 1rem;
      font-weight: 700;
      color: white;
    }

    .summary-row strong.text-warning {
      color: #fcd34d;
    }

    .summary-row strong.text-danger {
      color: #fca5a5;
    }

    /* Confirm Modal */
    .confirm-modal-content {
      text-align: center;
      padding: 1rem;
    }

    .confirm-icon {
      width: 3.5rem;
      height: 3.5rem;
      margin: 0 auto 1rem;
      background: rgba(191, 198, 33, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BFC621;
    }

    .confirm-modal-content h3 {
      font-size: 1.125rem;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 0.5rem 0;
    }

    .confirm-modal-content > p {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0 0 1.5rem 0;
    }

    .confirm-files {
      background: #f9fafb;
      border-radius: 0.75rem;
      padding: 0.75rem;
      margin-bottom: 1.5rem;
      max-height: 120px;
      overflow-y: auto;
    }

    .confirm-file {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 0;
      font-size: 0.75rem;
    }

    .confirm-file svg {
      color: #BFC621;
      flex-shrink: 0;
    }

    .file-name {
      flex: 1;
      color: #374151;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .file-size {
      color: #9ca3af;
      flex-shrink: 0;
    }

    .confirm-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: center;
    }
  `]
})
export class UploadCenterComponent {
  private router = inject(Router);
  private academicLoadService = inject(AcademicLoadService);

  // Signals
  stage = signal<'select' | 'processing' | 'done'>('select');
  currentStep = signal(0);
  files = signal<FileItem[]>([]);
  progress = signal(0);
  processingLabel = signal('Iniciando...');
  result = signal<ProcessingResult | null>(null);
  uploadHistory = signal<UploadRecord[]>([]);
  showConfirmModal = signal(false);

  // Steps
  steps: Step[] = [
    { label: 'Seleccionar', icon: 'cloud-upload', description: 'Agrega archivos Excel' },
    { label: 'Procesando', icon: 'sparkles', description: 'Algoritmo en acción' },
    { label: 'Listo', icon: 'check-circle', description: 'Horarios generados' }
  ];

  // Processing steps
  processingSteps: ProgressStep[] = [
    { label: 'Validación', completed: false },
    { label: 'Asignación', completed: false },
    { label: 'Detección', completed: false }
  ];

  constructor() {
    this.loadUploadHistory();
  }

  onFilesDropped(event: FileDropEvent): void {
    if (event.rejected.length > 0) {
      console.warn('Archivos rechazados:', event.rejected);
    }

    const newFiles = event.files.map(file => this.createFileItem(file));
    this.files.update(current => [...current, ...newFiles]);
  }

  private createFileItem(file: File): FileItem {
    return {
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
      size: this.formatFileSize(file.size),
      status: 'queued'
    };
  }

  private formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  onRemoveFile(file: FileItem): void {
    this.files.update(current => current.filter(f => f.id !== file.id));
  }

  onPreviewFile(file: FileItem): void {
    console.log('Preview file:', file);
    // Implementar vista previa
  }

  onClearAll(): void {
    this.files.set([]);
  }

  onAddMore(): void {
    // El componente FileDropzone se encarga de esto
  }

  async startProcessing(): Promise<void> {
    this.showConfirmModal.set(false);
    this.stage.set('processing');
    this.currentStep.set(1);
    this.progress.set(0);

    const processingSteps = [
      { p: 15, label: 'Validando estructura de archivos...' },
      { p: 30, label: 'Leyendo datos académicos...' },
      { p: 50, label: 'Ejecutando algoritmo de asignación...' },
      { p: 70, label: 'Resolviendo restricciones de aulas...' },
      { p: 85, label: 'Detectando conflictos...' },
      { p: 100, label: '¡Horarios generados exitosamente!' }
    ];

    for (const { p, label } of processingSteps) {
      await new Promise(r => setTimeout(r, 800));
      this.progress.set(p);
      this.processingLabel.set(label);
      
      // Actualizar steps
      if (p >= 30) this.processingSteps[0].completed = true;
      if (p >= 70) this.processingSteps[1].completed = true;
      if (p >= 85) this.processingSteps[2].completed = true;
    }

    // Simular resultado
    const schedules = this.files().length * (Math.floor(Math.random() * 40) + 50);
    const conflicts = Math.floor(Math.random() * 5);

    this.result.set({ schedules, conflicts });
    this.stage.set('done');
    this.currentStep.set(2);

    // Guardar en historial
    this.files().forEach(f => {
      const newUpload: UploadRecord = {
        id: `u${Date.now()}-${Math.random()}`,
        filename: f.name,
        uploadedAt: new Date().toISOString(),
        status: conflicts > 0 ? 'with_conflicts' : 'processed',
        schedulesGenerated: Math.floor(schedules / this.files().length),
        conflictsDetected: Math.floor(conflicts / this.files().length),
        faculty: 'Todas las facultades',
        processedAt: new Date().toISOString()
      };
      this.uploadHistory.update(current => [newUpload, ...current]);
    });
  }

  reset(): void {
    this.stage.set('select');
    this.currentStep.set(0);
    this.files.set([]);
    this.progress.set(0);
    this.result.set(null);
    this.processingLabel.set('Iniciando...');
    this.processingSteps.forEach(s => s.completed = false);
  }

  viewSchedules(): void {
    this.router.navigate(['/director/schedules']);
  }

  viewConflicts(): void {
    this.router.navigate(['/director/conflicts']);
  }

  downloadTemplate(): void {
    this.academicLoadService.downloadTemplate().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'plantilla_carga_academica.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading template:', err);
        // Mostrar mensaje de error
      }
    });
  }

  private loadUploadHistory(): void {
    // Cargar desde el servicio o localStorage
    this.uploadHistory.set([
      {
        id: 'u1',
        filename: 'carga_2024_I.xlsx',
        uploadedAt: new Date(Date.now() - 86400000).toISOString(),
        status: 'processed',
        schedulesGenerated: 156,
        conflictsDetected: 0,
        faculty: 'Ingeniería'
      },
      {
        id: 'u2',
        filename: 'carga_2024_II.xlsx',
        uploadedAt: new Date(Date.now() - 172800000).toISOString(),
        status: 'with_conflicts',
        schedulesGenerated: 142,
        conflictsDetected: 3,
        faculty: 'Ciencias'
      }
    ]);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'processed': 'Procesado',
      'with_conflicts': 'Con conflictos',
      'pending': 'Pendiente',
      'processing': 'Procesando',
      'error': 'Error'
    };
    return labels[status] || status;
  }

  getStatusVariant(status: string): any {
    const variants: Record<string, any> = {
      'processed': 'success',
      'with_conflicts': 'warning',
      'pending': 'default',
      'processing': 'primary',
      'error': 'danger'
    };
    return variants[status] || 'default';
  }
}
