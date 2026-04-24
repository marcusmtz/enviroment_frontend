import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export interface FileDropEvent {
  files: File[];
  rejected: File[];
}

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div 
      class="dropzone-container"
      [class.dragging]="isDragging"
      [class.disabled]="disabled"
      (click)="onClick()"
      (drop)="onDrop($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
    >
      <input 
        #fileInput
        type="file"
        [accept]="accept"
        [multiple]="multiple"
        (change)="onFileSelect($event)"
        class="hidden-input"
      />
      
      <div class="dropzone-content">
        <div class="icon-wrapper" [class.dragging]="isDragging">
          <app-icon 
            [name]="isDragging ? 'check-circle' : icon" 
            size="xl" 
          />
        </div>
        
        <h3 class="title">
          {{ isDragging ? dropTitle : title }}
        </h3>
        
        <p class="subtitle">{{ subtitle }}</p>
        
        @if (showButton) {
          <button 
            type="button"
            class="select-button"
            (click)="$event.stopPropagation()"
          >
            <app-icon name="plus" size="sm" />
            {{ buttonText }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .dropzone-container {
      position: relative;
      width: 100%;
      min-height: 240px;
      border: 2px dashed #d1d5db;
      border-radius: 1rem;
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .dropzone-container:hover:not(.disabled) {
      border-color: #BFC621;
      background: rgba(191, 198, 33, 0.03);
    }

    .dropzone-container.dragging {
      border-color: #BFC621;
      background: rgba(191, 198, 33, 0.08);
      transform: scale(1.01);
    }

    .dropzone-container.disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .hidden-input {
      position: absolute;
      width: 0;
      height: 0;
      opacity: 0;
      pointer-events: none;
    }

    .dropzone-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 2rem;
    }

    .icon-wrapper {
      width: 4rem;
      height: 4rem;
      border-radius: 1rem;
      background: rgba(191, 198, 33, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      transition: all 0.3s ease;
      color: #BFC621;
    }

    .icon-wrapper.dragging {
      background: #BFC621;
      color: white;
    }

    .title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 0.5rem 0;
    }

    .subtitle {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0 0 1.5rem 0;
    }

    .select-button {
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

    .select-button:hover {
      background: #a8b01c;
    }

    .select-button:active {
      transform: translateY(1px);
    }
  `]
})
export class FileDropzoneComponent {
  @Input() accept = '.xlsx,.xls,.csv';
  @Input() multiple = true;
  @Input() maxFileSize = 10 * 1024 * 1024; // 10MB default
  @Input() disabled = false;
  @Input() title = 'Arrastra tus archivos aquí';
  @Input() dropTitle = '¡Suelta los archivos!';
  @Input() subtitle = 'Archivos permitidos: .xlsx, .xls, .csv';
  @Input() buttonText = 'Seleccionar Archivos';
  @Input() showButton = true;
  @Input() icon: 'upload' | 'file-text' | 'file-spreadsheet' = 'file-spreadsheet';
  
  @Output() filesDropped = new EventEmitter<FileDropEvent>();
  @Output() filesSelected = new EventEmitter<FileDropEvent>();

  isDragging = false;

  @HostListener('document:dragover', ['$event'])
  onDocumentDragOver(e: DragEvent): void {
    e.preventDefault();
  }

  @HostListener('document:drop', ['$event'])
  onDocumentDrop(e: DragEvent): void {
    e.preventDefault();
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    if (!this.disabled) {
      this.isDragging = true;
    }
  }

  onDragLeave(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging = false;
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging = false;
    
    if (this.disabled) return;

    const files = Array.from(e.dataTransfer?.files || []);
    this.processFiles(files, this.filesDropped);
  }

  onFileSelect(e: Event): void {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.processFiles(files, this.filesSelected);
    input.value = ''; // Reset input
  }

  private processFiles(
    files: File[], 
    emitter: EventEmitter<FileDropEvent>
  ): void {
    const acceptedFiles: File[] = [];
    const rejectedFiles: File[] = [];

    files.forEach(file => {
      const isValidType = this.accept.split(',').some(ext => 
        file.name.toLowerCase().endsWith(ext.trim().toLowerCase())
      );
      const isValidSize = file.size <= this.maxFileSize;

      if (isValidType && isValidSize) {
        acceptedFiles.push(file);
      } else {
        rejectedFiles.push(file);
      }
    });

    emitter.emit({ files: acceptedFiles, rejected: rejectedFiles });
  }

  onClick(): void {
    if (!this.disabled) {
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;
      input?.click();
    }
  }
}
