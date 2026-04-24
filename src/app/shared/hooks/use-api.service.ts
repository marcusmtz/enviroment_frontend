import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, tap, throwError, of, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class UseApiService {
  private http = inject(HttpClient);

  /**
   * Crea un hook de API para una entidad específica
   * @param endpoint Endpoint de la API (ej: '/api/auth/users')
   */
  for<T>(endpoint: string): UseApi<T> {
    return new UseApi<T>(this.http, endpoint);
  }
}

export class UseApi<T> {
  private data = signal<T | null>(null);
  private listData = signal<T[]>([]);
  private loading = signal(false);
  private error = signal<string | null>(null);

  readonly data$ = this.data.asReadonly();
  readonly listData$ = this.listData.asReadonly();
  readonly loading$ = this.loading.asReadonly();
  readonly error$ = this.error.asReadonly();
  readonly hasData$ = () => this.data() !== null;
  readonly hasList$ = () => this.listData().length > 0;

  constructor(
    private http: HttpClient,
    private endpoint: string
  ) {
    // Construir URL completa
    if (!endpoint.startsWith('http')) {
      const baseUrl = environment.apiUrl.replace(/\/$/, '');
      const ep = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      this.endpoint = `${baseUrl}${ep}`;
    }
  }

  /** GET - Lista todos los recursos */
  getAll(params?: Record<string, string | number>): Observable<T[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<T[]>(this.endpoint, { params: params as any }).pipe(
      tap({
        next: (data) => {
          this.listData.set(data);
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => {
        this.listData.set([]);
        return throwError(() => err);
      })
    );
  }

  /** GET - Obtiene un recurso por ID */
  getById(id: number | string): Observable<T> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<T>(`${this.endpoint}/${id}`).pipe(
      tap({
        next: (data) => {
          this.data.set(data);
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => throwError(() => err))
    );
  }

  /** POST - Crea un nuevo recurso */
  create(body: unknown): Observable<T> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.post<T>(this.endpoint, body).pipe(
      tap({
        next: (data) => {
          this.data.set(data);
          // Agregar a la lista si es un array
          const current = this.listData();
          if (Array.isArray(current)) {
            this.listData.set([...current, data]);
          }
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => throwError(() => err))
    );
  }

  /** PUT - Actualiza un recurso */
  update(id: number | string, body: unknown): Observable<T> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.put<T>(`${this.endpoint}/${id}`, body).pipe(
      tap({
        next: (data) => {
          this.data.set(data);
          // Actualizar en la lista
          const current = this.listData();
          if (Array.isArray(current)) {
            this.listData.set(current.map(item => 
              (item as any)?.id === id || (item as any)?.id === Number(id) 
                ? data 
                : item
            ));
          }
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => throwError(() => err))
    );
  }

  /** PATCH - Actualización parcial */
  patch(id: number | string, body: unknown): Observable<T> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.patch<T>(`${this.endpoint}/${id}`, body).pipe(
      tap({
        next: (data) => {
          this.data.set(data);
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => throwError(() => err))
    );
  }

  /** DELETE - Elimina un recurso */
  delete(id: number | string): Observable<void> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.delete<void>(`${this.endpoint}/${id}`).pipe(
      tap({
        next: () => {
          this.data.set(null);
          // Remover de la lista
          const current = this.listData();
          if (Array.isArray(current)) {
            this.listData.set(current.filter(item => 
              (item as any)?.id !== id && (item as any)?.id !== Number(id)
            ));
          }
          this.loading.set(false);
        },
        error: (err) => this.setError(err)
      }),
      catchError((err) => throwError(() => err))
    );
  }

  /** Resetea el estado */
  reset(): void {
    this.data.set(null);
    this.listData.set([]);
    this.loading.set(false);
    this.error.set(null);
  }

  /** Actualiza la lista manualmente (útil después de mutaciones locales) */
  setList(items: T[]): void {
    this.listData.set(items);
  }

  /** Agrega un item a la lista */
  addToList(item: T): void {
    this.listData.update(list => [...list, item]);
  }

  /** Remueve un item de la lista por ID */
  removeFromList(id: number | string): void {
    this.listData.update(list => list.filter(item => 
      (item as any)?.id !== id && (item as any)?.id !== Number(id)
    ));
  }

  /** Actualiza un item en la lista por ID */
  updateInList(id: number | string, updated: T): void {
    this.listData.update(list => list.map(item =>
      (item as any)?.id === id || (item as any)?.id === Number(id)
        ? updated
        : item
    ));
  }

  private setError(err: HttpErrorResponse): void {
    this.loading.set(false);
    
    if (err.status === 0) {
      this.error.set('Error de conexión. Verifique su red.');
    } else if (err.status === 401) {
      this.error.set('No autorizado. Inicie sesión.');
    } else if (err.status === 403) {
      this.error.set('Acceso prohibido.');
    } else if (err.status === 404) {
      this.error.set('Recurso no encontrado.');
    } else if (err.status >= 500) {
      this.error.set('Error del servidor. Intente más tarde.');
    } else {
      this.error.set(err.error?.message || `Error ${err.status}`);
    }
  }
}
