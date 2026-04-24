import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FacultyPolicyService } from '../../../core/services/faculty-policy.service';
import { ProfessionalSchoolService } from '../../../core/services/professional-school.service';

interface FacultyPolicy {
  idFacultyPolicy: number;
  idProfessionalSchool: number | null;
  startTime: string;
  endTime: string;
  travelMarginMinutes: number;
  maxHoursPerDay: number;
  maxConsecutiveHours: number;
  allowSplit: boolean;
  minHoursAvailableMargin: number;
  isActive: boolean;
}

interface ProfessionalSchool {
  idProfessionalSchool: number;
  name: string;
}

@Component({
  selector: 'app-faculty-policy',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faculty-policy.component.html',
  styleUrls: ['./faculty-policy.component.css']
})
export class FacultyPolicyComponent implements OnInit {
  private policyService = inject(FacultyPolicyService);
  private schoolService = inject(ProfessionalSchoolService);

  policies: FacultyPolicy[] = [];
  schools: ProfessionalSchool[] = [];
  
  // Form fields
  newPolicy = {
    idProfessionalSchool: null as number | null,
    startTime: '08:00:00',
    endTime: '21:00:00',
    travelMarginMinutes: 10,
    maxHoursPerDay: 6,
    maxConsecutiveHours: 4,
    allowSplit: true,
    minHoursAvailableMargin: 2,
    isActive: true
  };

  editingId: number | null = null;
  editingPolicy: any = {};

  // Delete popup
  pendingDeleteId: number | null = null;
  pendingDeleteName = '';
  popupStyle: { [k: string]: string } | null = null;
  showToast = false;
  toastMessage = '';
  toastTimer: any = null;

  ngOnInit() {
    this.loadPolicies();
    this.loadSchools();
  }

  loadPolicies() {
    this.policyService.getAll().subscribe({
      next: (res: any) => {
        this.policies = Array.isArray(res) ? res : [];
      },
      error: () => {
        this.policies = [];
      }
    });
  }

  loadSchools() {
    this.schoolService.getProfessionalSchools().subscribe({
      next: (res: any) => {
        this.schools = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      },
      error: () => {
        this.schools = [];
      }
    });
  }

  create() {
    const payload = {
      ...this.newPolicy,
      idProfessionalSchool: this.newPolicy.idProfessionalSchool ?? undefined
    };
    this.policyService.create(payload).subscribe({
      next: () => {
        this.resetForm();
        this.loadPolicies();
        this.showToastMessage('Política creada correctamente');
      },
      error: () => {
        this.showToastMessage('Error al crear política');
      }
    });
  }

  edit(p: FacultyPolicy) {
    this.editingId = p.idFacultyPolicy;
    this.editingPolicy = { ...p };
  }

  cancelEdit() {
    this.editingId = null;
    this.editingPolicy = {};
  }

  save() {
    if (this.editingId === null) return;
    this.policyService.update(this.editingId, this.editingPolicy).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadPolicies();
        this.showToastMessage('Política actualizada');
      },
      error: () => {
        this.showToastMessage('Error al actualizar');
      }
    });
  }

  confirmRemove(p: FacultyPolicy, ev?: MouseEvent) {
    this.pendingDeleteId = p.idFacultyPolicy;
    this.pendingDeleteName = `Política ${p.idFacultyPolicy}`;

    try {
      const btn = ev?.currentTarget as HTMLElement | undefined;
      const react = btn ? btn.getBoundingClientRect() : undefined;
      const popupW = 224;
      const popupH = 96;
      let top: number, left: number;
      if (react) {
        top = react.top > popupH + 20 ? react.top - popupH - 8 : react.bottom + 8;
        left = react.left + react.width / 2 - popupW / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - popupW - 8));
      } else {
        top = Math.max(8, window.innerHeight / 2 - popupH / 2);
        left = Math.max(8, window.innerWidth / 2 - popupW / 2);
      }
      this.popupStyle = { position: 'fixed', top: `${top}px`, left: `${left}px` };
    } catch {
      this.popupStyle = null;
    }
  }

  cancelRemove() {
    this.pendingDeleteId = null;
    this.pendingDeleteName = '';
    this.popupStyle = null;
  }

  performDelete() {
    if (!this.pendingDeleteId) return;
    this.policyService.delete(this.pendingDeleteId).subscribe({
      next: () => {
        this.pendingDeleteId = null;
        this.pendingDeleteName = '';
        this.popupStyle = null;
        this.loadPolicies();
        this.showToastMessage('Política eliminada');
      },
      error: () => {
        this.showToastMessage('Error al eliminar');
        this.cancelRemove();
      }
    });
  }

  getSchoolName(id: number | null): string {
    if (!id) return 'General (todas las carreras)';
    const school = this.schools.find(s => s.idProfessionalSchool === id);
    return school ? school.name : `Carrera ${id}`;
  }

  private resetForm() {
    this.newPolicy = {
      idProfessionalSchool: null,
      startTime: '08:00:00',
      endTime: '21:00:00',
      travelMarginMinutes: 10,
      maxHoursPerDay: 6,
      maxConsecutiveHours: 4,
      allowSplit: true,
      minHoursAvailableMargin: 2,
      isActive: true
    };
  }

  private showToastMessage(msg: string) {
    this.toastMessage = msg;
    this.showToast = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.showToast = false;
      this.toastMessage = '';
    }, 3000);
  }

  volver() {
    window.history.back();
  }
}