import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TeacherAvailabilityService } from '../../../core/services/teacher-availability.service';
import { TeacherService } from '../../../core/services/teacher.service';

interface TeacherAvailability {
  idAvailability: number;
  idTeacher: number;
  idWeekDay: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

interface Teacher {
  idTeacher: number;
  name: string;
}

const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

@Component({
  selector: 'app-teacher-availability',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './teacher-availability.component.html',
  styleUrls: ['./teacher-availability.component.css']
})
export class TeacherAvailabilityComponent implements OnInit {
  private availabilityService = inject(TeacherAvailabilityService);
  private teacherService = inject(TeacherService);

  availabilities: TeacherAvailability[] = [];
  teachers: Teacher[] = [];

  newAvailability = {
    idTeacher: null as number | null,
    idWeekDay: 1,
    startTime: '08:00',
    endTime: '12:00',
    isAvailable: true
  };

  editingId: number | null = null;
  editingData: any = {};

  pendingDeleteId: number | null = null;
  pendingDeleteName = '';
  popupStyle: { [k: string]: string } | null = null;
  showToast = false;
  toastMessage = '';
  toastTimer: any = null;

  weekDays = WEEKDAYS;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.availabilityService.getAll().subscribe({
      next: (res: any) => {
        this.availabilities = Array.isArray(res) ? res : [];
      }
    });
    this.teacherService.getTeachers().subscribe({
      next: (res: any) => {
        this.teachers = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      }
    });
  }

  create() {
    if (!this.newAvailability.idTeacher) return;
    const payload = {
      idTeacher: this.newAvailability.idTeacher,
      idWeekDay: this.newAvailability.idWeekDay,
      startTime: this.newAvailability.startTime + ':00',
      endTime: this.newAvailability.endTime + ':00',
      isAvailable: this.newAvailability.isAvailable
    };
    this.availabilityService.create(payload).subscribe({
      next: () => {
        this.resetForm();
        this.loadData();
        this.showToastMessage('Disponibilidad creada');
      },
      error: () => this.showToastMessage('Error al crear')
    });
  }

  edit(a: TeacherAvailability) {
    this.editingId = a.idAvailability;
    this.editingData = {
      ...a,
      startTime: a.startTime.substring(0, 5),
      endTime: a.endTime.substring(0, 5)
    };
  }

  cancelEdit() {
    this.editingId = null;
    this.editingData = {};
  }

  save() {
    if (this.editingId === null) return;
    const payload = {
      ...this.editingData,
      startTime: this.editingData.startTime + ':00',
      endTime: this.editingData.endTime + ':00'
    };
    this.availabilityService.update(this.editingId, payload).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadData();
        this.showToastMessage('Actualizado');
      },
      error: () => this.showToastMessage('Error al actualizar')
    });
  }

  confirmRemove(a: TeacherAvailability, ev?: MouseEvent) {
    this.pendingDeleteId = a.idAvailability;
    this.pendingDeleteName = this.getTeacherName(a.idTeacher);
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

  cancelRemove() {
    this.pendingDeleteId = null;
    this.pendingDeleteName = '';
    this.popupStyle = null;
  }

  performDelete() {
    if (!this.pendingDeleteId) return;
    this.availabilityService.delete(this.pendingDeleteId).subscribe({
      next: () => {
        this.cancelRemove();
        this.loadData();
        this.showToastMessage('Eliminado');
      },
      error: () => this.showToastMessage('Error al eliminar')
    });
  }

  getTeacherName(id: number): string {
    const t = this.teachers.find(teacher => teacher.idTeacher === id);
    return t ? t.name : `Docente ${id}`;
  }

  getWeekDayName(id: number): string {
    return this.weekDays[id - 1] || `Día ${id}`;
  }

  private resetForm() {
    this.newAvailability = { idTeacher: null, idWeekDay: 1, startTime: '08:00', endTime: '12:00', isAvailable: true };
  }

  private showToastMessage(msg: string) {
    this.toastMessage = msg;
    this.showToast = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.showToast = false; this.toastMessage = ''; }, 3000);
  }

  volver() { window.history.back(); }
}