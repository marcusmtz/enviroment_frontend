import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CourseAssignmentService } from '../../../core/services/course-assignment.service';
import { CourseService } from '../../../core/services/course.service';
import { TeacherService } from '../../../core/services/teacher.service';
import { GroupService } from '../../../core/services/group.service';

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

interface Course { idCourse: number; name: string; }
interface Teacher { idTeacher: number; name: string; lastName: string; }
interface Group { idGroup: number; name: string; }

@Component({
  selector: 'app-course-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './course-assignment.component.html',
  styleUrls: ['./course-assignment.component.css']
})
export class CourseAssignmentComponent implements OnInit {
  private assignmentService = inject(CourseAssignmentService);
  private courseService = inject(CourseService);
  private teacherService = inject(TeacherService);
  private groupService = inject(GroupService);

  assignments: CourseAssignment[] = [];
  courses: Course[] = [];
  teachers: Teacher[] = [];
  groups: Group[] = [];

  newAssignment = {
    idCourse: null as number | null,
    idTeacher: null as number | null,
    idGroup: null as number | null,
    totalHours: 4,
    isSplittable: true,
    splitHours: 2,
    priority: 1
  };

  editingId: number | null = null;
  editingData: any = {};

  pendingDeleteId: number | null = null;
  popupStyle: { [k: string]: string } | null = null;
  showToast = false;
  toastMessage = '';
  toastTimer: any = null;

  ngOnInit() { this.loadData(); }

  loadData() {
    this.assignmentService.getCouseAssignment().subscribe({
      next: (res: any) => {
        this.assignments = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      }
    });
    this.courseService.getCourses().subscribe({
      next: (res: any) => this.courses = Array.isArray(res?.data) ? res.data : []
    });
    this.teacherService.getTeachers().subscribe({
      next: (res: any) => this.teachers = Array.isArray(res?.data) ? res.data : []
    });
    this.groupService.getGroups().subscribe({
      next: (res: any) => this.groups = Array.isArray(res?.data) ? res.data : []
    });
  }

  create() {
    if (!this.newAssignment.idCourse || !this.newAssignment.idTeacher || !this.newAssignment.idGroup) return;
    this.assignmentService.createCourseType(this.newAssignment).subscribe({
      next: () => { this.resetForm(); this.loadData(); this.showToastMessage('Asignación creada'); },
      error: () => this.showToastMessage('Error al crear')
    });
  }

  edit(a: CourseAssignment) {
    this.editingId = a.idCourseAssignment;
    this.editingData = { ...a };
  }

  cancelEdit() { this.editingId = null; this.editingData = {}; }

  save() {
    if (this.editingId === null) return;
    this.assignmentService.updateCourseType(this.editingId, this.editingData).subscribe({
      next: () => { this.cancelEdit(); this.loadData(); this.showToastMessage('Actualizado'); },
      error: () => this.showToastMessage('Error al actualizar')
    });
  }

  confirmRemove(a: CourseAssignment, ev?: MouseEvent) {
    this.pendingDeleteId = a.idCourseAssignment;
    try {
      const btn = ev?.currentTarget as HTMLElement;
      const react = btn?.getBoundingClientRect();
      const popupW = 224, popupH = 96;
      let top = react ? (react.top > popupH + 20 ? react.top - popupH - 8 : react.bottom + 8) : window.innerHeight / 2 - popupH / 2;
      let left = react ? react.left + react.width / 2 - popupW / 2 : window.innerWidth / 2 - popupW / 2;
      left = Math.max(8, Math.min(left, window.innerWidth - popupW - 8));
      this.popupStyle = { position: 'fixed', top: `${top}px`, left: `${left}px` };
    } catch { this.popupStyle = null; }
  }

  cancelRemove() { this.pendingDeleteId = null; this.popupStyle = null; }

  performDelete() {
    if (!this.pendingDeleteId) return;
    this.assignmentService.deleteCourseType(this.pendingDeleteId).subscribe({
      next: () => { this.cancelRemove(); this.loadData(); this.showToastMessage('Eliminado'); },
      error: () => this.showToastMessage('Error al eliminar')
    });
  }

  getCourseName(id: number): string { return this.courses.find(c => c.idCourse === id)?.name || `Curso ${id}`; }
  getTeacherName(id: number): string { const t = this.teachers.find(t => t.idTeacher === id); return t ? `${t.name} ${t.lastName}` : `Docente ${id}`; }
  getGroupName(id: number): string { return this.groups.find(g => g.idGroup === id)?.name || `Grupo ${id}`; }

  private resetForm() { this.newAssignment = { idCourse: null, idTeacher: null, idGroup: null, totalHours: 4, isSplittable: true, splitHours: 2, priority: 1 }; }
  private showToastMessage(msg: string) { this.toastMessage = msg; this.showToast = true; if (this.toastTimer) clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => { this.showToast = false; this.toastMessage = ''; }, 3000); }
  volver() { window.history.back(); }
}