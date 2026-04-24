import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FacultyPolicy, FacultyPolicyRequest } from '../models/faculty-policy.model';

@Injectable({
  providedIn: 'root',
})
export class FacultyPolicyService {
  private apiUrl = `${environment.apiUrl}/api/v1/faculty-policies`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<FacultyPolicy[]> {
    return this.http.get<FacultyPolicy[]>(this.apiUrl);
  }

  getById(id: number): Observable<FacultyPolicy> {
    return this.http.get<FacultyPolicy>(`${this.apiUrl}/${id}`);
  }

  create(body: FacultyPolicyRequest): Observable<FacultyPolicy> {
    return this.http.post<FacultyPolicy>(this.apiUrl, body);
  }

  update(id: number, body: FacultyPolicyRequest): Observable<FacultyPolicy> {
    return this.http.put<FacultyPolicy>(`${this.apiUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}