import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TeacherAvailability, TeacherAvailabilityRequest } from '../models/teacher-availability.model';

@Injectable({
  providedIn: 'root',
})
export class TeacherAvailabilityService {
  private apiUrl = `${environment.apiUrl}/api/v1/teacher-availabilities`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<TeacherAvailability[]> {
    return this.http.get<TeacherAvailability[]>(this.apiUrl);
  }

  getById(id: number): Observable<TeacherAvailability> {
    return this.http.get<TeacherAvailability>(`${this.apiUrl}/${id}`);
  }

  create(body: TeacherAvailabilityRequest): Observable<TeacherAvailability> {
    return this.http.post<TeacherAvailability>(this.apiUrl, body);
  }

  update(id: number, body: TeacherAvailabilityRequest): Observable<TeacherAvailability> {
    return this.http.put<TeacherAvailability>(`${this.apiUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}