import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FacultyWorkDay, FacultyWorkDayRequest } from '../models/faculty-work-day.model';

@Injectable({
  providedIn: 'root',
})
export class FacultyWorkDayService {
  private apiUrl = `${environment.apiUrl}/api/v1/faculty-work-days`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<FacultyWorkDay[]> {
    return this.http.get<FacultyWorkDay[]>(this.apiUrl);
  }

  getById(id: number): Observable<FacultyWorkDay> {
    return this.http.get<FacultyWorkDay>(`${this.apiUrl}/${id}`);
  }

  create(body: FacultyWorkDayRequest): Observable<FacultyWorkDay> {
    return this.http.post<FacultyWorkDay>(this.apiUrl, body);
  }

  update(id: number, body: FacultyWorkDayRequest): Observable<FacultyWorkDay> {
    return this.http.put<FacultyWorkDay>(`${this.apiUrl}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getByProfessionalSchool(professionalSchoolId: number): Observable<FacultyWorkDay[]> {
    return this.http.get<FacultyWorkDay[]>(`${this.apiUrl}/professional-school/${professionalSchoolId}`);
  }
}