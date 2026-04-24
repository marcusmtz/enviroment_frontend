import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface CourseAssignment {
  idCourseAssignment: number;
  idCourse: number;
  idTeacher: number;
  idGroup: number;
  totalHours: number;
  assignedHours: number;
  isSplittable: boolean;
  splitHours: number;
  priority: number;
  isAssigned: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class CourseAssignmentService {
  private apiUrl = `${environment.apiUrl}/api/v1/course-assignments`;
  constructor(private http: HttpClient) {}

  getCouseAssignment(): Observable<CourseAssignment[]> {
    return this.http.get<CourseAssignment[]>(this.apiUrl);
  }

  getCourseTypeById(id: number): Observable<CourseAssignment> {
    return this.http.get<CourseAssignment>(`${this.apiUrl}/${id}`);
  }

  createCourseType(body: any): Observable<CourseAssignment> {
    return this.http.post<CourseAssignment>(this.apiUrl, body);
  }

  updateCourseType(id: number, body: any): Observable<CourseAssignment> {
    return this.http.put<CourseAssignment>(`${this.apiUrl}/${id}`, body);
  }

  deleteCourseType(id?: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}