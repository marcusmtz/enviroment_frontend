/**
 * Ejemplo de componente refactorizado usando hooks y componentes reutilizables
 * Este archivo demuestra cómo usar la nueva arquitectura
 */
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Importar el hook de API
import { UseApiService } from '@shared/hooks/use-api.service';

// Importar componentes reutilizables
import { 
  PageHeaderComponent,
  DataTableComponent,
  ModalComponent,
  SearchFilterComponent,
  ConfirmDialogComponent,
  TableColumn,
  TableAction,
  IconName
} from '@shared';

// Modelo
interface Role {
  id: number;
  name: string;
  isActive: boolean;
}

/**
 * EJEMPLO 1: Uso del hook UseApi con signals
 * Este patrón elimina boilerplate y centraliza el manejo de estado
 */
@Component({
  selector: 'app-roles-example',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    SearchFilterComponent,
    ConfirmDialogComponent
  ],
  template: `
    <app-page-header 
      title="Gestión de Roles" 
      subtitle="Administra los roles del sistema"
    >
      <button class="btn btn-primary" (click)="openCreateModal()">
        + Nuevo Rol
      </button>
    </app-page-header>

    <!-- Filtros y búsqueda -->
    <app-search-filter
      [showSearch]="true"
      [showStatusFilter]="true"
      searchPlaceholder="Buscar roles..."
      (search)="onSearch($event)"
      (refresh)="load()"
    />

    <!-- Tabla con componentes reutilizables -->
    <app-data-table
      [columns]="columns"
      [data]="filteredRoles()"
      [actions]="actions"
      [loading]="roles.loading$()"
      emptyMessage="No hay roles registrados"
      emptyIcon="users"
    />

    <!-- Modal para crear/editar -->
    <app-modal
      [isOpen]="showModal()"
      [title]="editingId() ? 'Editar Rol' : 'Nuevo Rol'"
      (closed)="closeModal()"
    >
      <form class="form-grid" (ngSubmit)="save()">
        <div class="form-group">
          <label>Nombre</label>
          <input 
            type="text" 
            [(ngModel)]="formData.name" 
            name="name"
            class="form-control"
            required
          />
        </div>
        
        <div class="form-group">
          <label>Estado</label>
          <div class="checkbox-wrapper">
            <input 
              type="checkbox" 
              [(ngModel)]="formData.isActive" 
              name="isActive"
              id="isActive"
            />
            <label for="isActive">Activo</label>
          </div>
        </div>
      </form>

      <div modal-footer>
        <button class="btn btn-secondary" (click)="closeModal()">
          Cancelar
        </button>
        <button 
          class="btn btn-primary" 
          (click)="save()"
          [disabled]="roles.loading$()"
        >
          {{ roles.loading$() ? 'Guardando...' : 'Guardar' }}
        </button>
      </div>
    </app-modal>

    <!-- Diálogo de confirmación para eliminar -->
    <app-confirm-dialog
      [isOpen]="showDeleteDialog()"
      title="Eliminar Rol"
      [message]="'¿Está seguro de eliminar el rol'"
      [itemName]="deletingRoleName()"
      confirmLabel="Eliminar"
      cancelLabel="Cancelar"
      variant="danger"
      (confirm)="confirmDelete()"
      (cancel)="cancelDelete()"
    />
  `,
  styles: [`
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s;
    }
    
    .btn-primary {
      background: #0d6efd;
      color: white;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn:hover {
      opacity: 0.9;
    }
    
    .form-grid {
      display: grid;
      gap: 16px;
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    
    .form-group label {
      font-weight: 500;
      color: #495057;
    }
    
    .form-control {
      padding: 10px;
      border: 1px solid #ced4da;
      border-radius: 6px;
      font-size: 0.9rem;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #0d6efd;
    }
    
    .checkbox-wrapper {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `]
})
export class RolesExampleComponent implements OnInit {
  // Inject del servicio
  private api = inject(UseApiService);
  
  // Crear API hook para roles
  roles = this.api.for<Role>('/api/auth/roles');

  // Estado local con signals
  showModal = signal(false);
  showDeleteDialog = signal(false);
  editingId = signal<number | null>(null);
  deletingId = signal<number | null>(null);
  deletingRoleName = signal('');
  searchTerm = signal('');
  
  // Datos del formulario
  formData: Partial<Role> = {
    name: '',
    isActive: true
  };

  // Roles filtrados computados
  allRoles = signal<Role[]>([]);
  filteredRoles = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.allRoles().filter(role => 
      role.name.toLowerCase().includes(term)
    );
  });

  // Columnas de la tabla
  columns: TableColumn<Role>[] = [
    { key: 'id', label: 'ID', width: '80px' },
    { key: 'name', label: 'Nombre', sortable: true },
    { 
      key: 'isActive', 
      label: 'Estado', 
      type: 'badge',
      render: (val) => val ? 'Activo' : 'Inactivo'
    }
  ];

  // Acciones de la tabla
  actions: TableAction<Role>[] = [
    { 
      label: 'Editar', 
      icon: 'edit',
      action: (r) => this.edit(r),
      variant: 'primary'
    },
    { 
      label: 'Eliminar', 
      icon: 'trash-2',
      action: (r) => this.delete(r),
      variant: 'danger'
    }
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.roles.getAll().subscribe({
      next: (data) => this.allRoles.set(data),
      error: (err) => console.error('Error cargando roles:', err)
    });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.formData = { name: '', isActive: true };
    this.showModal.set(true);
  }

  edit(role: Role): void {
    this.editingId.set(role.id);
    this.formData = { ...role };
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingId.set(null);
  }

  save(): void {
    const id = this.editingId();
    const obs$ = id 
      ? this.roles.update(id, this.formData)
      : this.roles.create(this.formData);

    obs$.subscribe({
      next: () => {
        this.closeModal();
        this.load();
      },
      error: (err) => console.error('Error guardando:', err)
    });
  }

  delete(role: Role): void {
    this.deletingId.set(role.id);
    this.deletingRoleName.set(role.name);
    this.showDeleteDialog.set(true);
  }

  confirmDelete(): void {
    const id = this.deletingId();
    if (!id) return;

    this.roles.delete(id).subscribe({
      next: () => {
        this.cancelDelete();
        this.load();
      },
      error: (err) => console.error('Error eliminando:', err)
    });
  }

  cancelDelete(): void {
    this.showDeleteDialog.set(false);
    this.deletingId.set(null);
    this.deletingRoleName.set('');
  }
}
