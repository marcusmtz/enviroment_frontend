import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, tap, map, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginRequest, RegisterRequest } from '../models/auth.model';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  user: {
    id: number;
    username: string;
    email?: string;
    isActive: boolean;
    roles: string[];
    permissions: string[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API_URL = `${environment.apiUrl}/api/auth`;
  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user';
  private readonly PERMISSIONS_KEY = 'permissions';

  // Signals reactivos
  private currentUserSignal = signal<User | null>(this.getUserFromStorage());
  private permissionsSignal = signal<string[]>(this.getPermissionsFromStorage());

  // Computed para acceso reactivo
  currentUser = computed(() => this.currentUserSignal());
  userPermissions = computed(() => this.permissionsSignal());
  isAuthenticated = computed(() => !!this.currentUserSignal());

  // BehaviorSubject para compatibilidad con código existente
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {}

  /**
   * Login: obtiene token + usuario + roles + permisos en una sola llamada
   */
  login(credentials: LoginRequest, remember: boolean = false): Observable<void> {
    const url = remember 
      ? `${this.API_URL}/login/remember` 
      : `${this.API_URL}/login`;
    
    return this.http.post<LoginResponse>(url, credentials).pipe(
      tap((response) => {
        // Guardar tokens
        this.saveAccessToken(response.access_token);
        
        if (response.refresh_token) {
          this.saveRefreshToken(response.refresh_token);
        }

        // Construir objeto User con roles y permisos
        const user: User = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          isActive: response.user.isActive,
          roles: response.user.roles,
          permissions: response.user.permissions
        };

        // Guardar en storage y signals
        this.saveUser(user);
        this.savePermissions(response.user.permissions);
        
        // Actualizar signals
        this.currentUserSignal.set(user);
        this.permissionsSignal.set(response.user.permissions);
        this.currentUserSubject.next(user);
      }),
      map(() => void 0),
      catchError((error) => {
        console.error('Login error:', error);
        throw error;
      })
    );
  }

  /**
   * Obtiene el usuario actual con permisos desde el backend
   */
  fetchCurrentUser(): Observable<User> {
    return this.http.get<LoginResponse['user']>(`${this.API_URL}/me`).pipe(
      tap((userData) => {
        const user: User = {
          id: userData.id,
          username: userData.username,
          email: userData.email,
          isActive: userData.isActive,
          roles: userData.roles,
          permissions: userData.permissions
        };

        this.saveUser(user);
        this.savePermissions(userData.permissions);
        
        this.currentUserSignal.set(user);
        this.permissionsSignal.set(userData.permissions);
        this.currentUserSubject.next(user);
      }),
      map((userData) => ({
        id: userData.id,
        username: userData.username,
        email: userData.email,
        isActive: userData.isActive,
        roles: userData.roles,
        permissions: userData.permissions
      }))
    );
  }

  /**
   * Verifica si el usuario tiene un permiso específico
   */
  hasPermission(permission: string): boolean {
    return this.permissionsSignal().includes(permission);
  }

  /**
   * Verifica si el usuario tiene alguno de los permisos
   */
  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(p => this.permissionsSignal().includes(p));
  }

  /**
   * Verifica si el usuario tiene todos los permisos
   */
  hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(p => this.permissionsSignal().includes(p));
  }

  /**
   * Verifica si el usuario tiene un rol específico
   */
  hasRole(role: string): boolean {
    const user = this.currentUserSignal();
    return user?.roles.includes(role) ?? false;
  }

  /**
   * Verifica si el usuario tiene alguno de los roles
   */
  hasAnyRole(roles: string[]): boolean {
    const user = this.currentUserSignal();
    return user?.roles.some(r => roles.includes(r)) ?? false;
  }

  /**
   * Logout: limpia tokens, usuario y permisos
   */
  logout(): Observable<any> {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();

    if (!accessToken && !refreshToken) {
      this.clearSession();
      return of(null);
    }

    const body = {
      access_token: accessToken ?? '',
      refresh_token: refreshToken ?? ''
    };

    return this.http.post(`${this.API_URL}/logout`, body).pipe(
      tap(() => this.clearSession()),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  /**
   * Refresca el access token
   */
  refreshAccessToken(): Observable<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return of('');
    }

    return this.http.post<LoginResponse>(`${this.API_URL}/refresh`, { 
      refresh_token: refreshToken 
    }).pipe(
      tap((response) => {
        this.saveAccessToken(response.access_token);
        if (response.refresh_token) {
          this.saveRefreshToken(response.refresh_token);
        }
        if (response.user) {
          this.savePermissions(response.user.permissions);
          this.permissionsSignal.set(response.user.permissions);
        }
      }),
      map((response) => response.access_token),
      catchError((error) => {
        this.clearSession();
        throw error;
      })
    );
  }

  /**
   * Obtiene el rol principal del usuario
   */
  getPrimaryRole(): string | null {
    const user = this.currentUserSignal();
    return user?.roles[0] ?? null;
  }

  // =================== Storage Helpers ===================

  private saveAccessToken(token: string): void {
    sessionStorage.setItem(this.ACCESS_TOKEN_KEY, token);
  }

  private saveRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  private saveUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private savePermissions(permissions: string[]): void {
    localStorage.setItem(this.PERMISSIONS_KEY, JSON.stringify(permissions));
  }

  private getUserFromStorage(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  private getPermissionsFromStorage(): string[] {
    const permsStr = localStorage.getItem(this.PERMISSIONS_KEY);
    if (!permsStr) return [];
    try {
      return JSON.parse(permsStr);
    } catch {
      return [];
    }
  }

  getAccessToken(): string | null {
    return sessionStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    return this.currentUserSignal();
  }

  getUserPermissions(): string[] {
    return this.permissionsSignal();
  }

  clearSession(): void {
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.PERMISSIONS_KEY);

    this.currentUserSignal.set(null);
    this.permissionsSignal.set([]);
    this.currentUserSubject.next(null);
    
    this.router.navigate(['/login']);
  }

  // =================== User Management ===================
  
  register(data: RegisterRequest): Observable<any> {
    return this.http.post(`${this.API_URL}/register`, data);
  }
}
