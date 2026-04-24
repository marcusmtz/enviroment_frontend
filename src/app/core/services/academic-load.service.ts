import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UploadRecord {
  id: string;
  filename: string;
  uploadedAt: string;
  processedAt?: string;
  status: 'pending' | 'processing' | 'processed' | 'with_conflicts' | 'error';
  schedulesGenerated?: number;
  conflictsDetected?: number;
  faculty?: string;
  errorMessage?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface ProcessingStep {
  label: string;
  completed: boolean;
}

export interface ProcessingStatus {
  stage: 'uploading' | 'validating' | 'processing' | 'completed' | 'error';
  progress: number;
  steps: ProcessingStep[];
  currentLabel: string;
}

export interface UploadResponse {
  uploadId: string;
  filename: string;
  status: string;
  schedulesGenerated: number;
  conflictsDetected: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AcademicLoadService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/v1/academic-load`;

  uploadFile(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, formData).pipe(
      catchError(error => {
        console.error('Error uploading file:', error);
        return throwError(() => new Error(error.error?.message || 'Error al subir el archivo'));
      })
    );
  }

  uploadFileWithProgress(file: File): Observable<{ progress?: UploadProgress; response?: UploadResponse }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.apiUrl}/upload`, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map((event: HttpEvent<UploadResponse>) => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            const progress = event.total 
              ? Math.round(100 * event.loaded / event.total)
              : 0;
            return {
              progress: {
                loaded: event.loaded,
                total: event.total || 0,
                percentage: progress
              }
            };
          case HttpEventType.Response:
            return { response: event.body as UploadResponse };
          default:
            return {};
        }
      }),
      catchError(error => {
        console.error('Error uploading file:', error);
        return throwError(() => new Error(error.error?.message || 'Error al subir el archivo'));
      })
    );
  }

  getUploadHistory(): Observable<UploadRecord[]> {
    return this.http.get<UploadRecord[]>(`${this.apiUrl}/history`).pipe(
      catchError(error => {
        console.error('Error fetching upload history:', error);
        return throwError(() => new Error('Error al cargar el historial'));
      })
    );
  }

  getUploadById(id: string): Observable<UploadRecord> {
    return this.http.get<UploadRecord>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error fetching upload:', error);
        return throwError(() => new Error('Error al obtener la carga'));
      })
    );
  }

  deleteUpload(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting upload:', error);
        return throwError(() => new Error('Error al eliminar la carga'));
      })
    );
  }

  downloadTemplate(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/template`, {
      responseType: 'blob'
    }).pipe(
      catchError(error => {
        console.error('Error downloading template:', error);
        return throwError(() => new Error('Error al descargar la plantilla'));
      })
    );
  }

  confirmUpload(uploadId: string): Observable<UploadResponse> {
    return this.http.post<UploadResponse>(`${this.apiUrl}/${uploadId}/confirm`, {}).pipe(
      catchError(error => {
        console.error('Error confirming upload:', error);
        return throwError(() => new Error('Error al confirmar la carga'));
      })
    );
  }
}
