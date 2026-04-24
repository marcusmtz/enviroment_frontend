# Shared Components & Hooks

Biblioteca de componentes reutilizables y hooks para Angular.

## 📦 Estructura

```
shared/
├── hooks/
│   └── use-api.service.ts     # Hook para peticiones HTTP con signals
├── components/
│   ├── icon/                  # Sistema de iconos Lucide
│   │   ├── icon.component.ts   # Componente IconComponent
│   │   └── icons.ts          # Definiciones SVG de Lucide
│   ├── data-table/            # Tabla genérica con acciones
│   ├── confirm-dialog/         # Diálogo de confirmación
│   ├── status-badge/           # Badge para estados
│   ├── empty-state/            # Estado vacío
│   ├── modal/                  # Modal genérico
│   ├── page-header/            # Encabezado de página
│   └── search-filter/          # Búsqueda y filtros
└── index.ts                    # Exports centralizados
```

## 🎨 Sistema de Iconos (Lucide)

El proyecto usa **Lucide Icons** con un sistema de componentes custom para no depender de npm.

### Uso

```typescript
// Para agregar más iconos, editar shared/components/icon/icons.ts
// Agregar en el objeto ICONS el nombre y el SVG correspondiente
```

### Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `name` | `IconName` | `'info'` | Nombre del icono |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Tamaño |
| `color` | `string` | `currentColor` | Color CSS |
| `primary` | `boolean` | `false` | Color azul primario |
| `success` | `boolean` | `false` | Color verde éxito |
| `danger` | `boolean` | `false` | Color rojo peligro |
| `warning` | `boolean` | `false` | Color amarillo advertencia |
| `muted` | `boolean` | `false` | Color gris secundario |

### Iconos disponibles

Todos los iconos de Lucide están disponibles. Principales:

**Acciones**: `plus`, `minus`, `edit`, `trash-2`, `save`, `copy`, `search`, `filter`

**Navegación**: `arrow-left`, `arrow-right`, `arrow-up`, `arrow-down`, `chevron-left`, `chevron-right`, `home`, `menu`

**Estado**: `check`, `check-circle`, `x`, `x-circle`, `alert-circle`, `alert-triangle`, `info`, `help-circle`

**Usuarios**: `user`, `users`, `log-in`, `log-out`, `settings`, `lock`, `key`

**Archivos**: `file`, `file-text`, `folder`, `download`, `upload`, `clipboard`

**General**: `calendar`, `clock`, `bell`, `mail`, `phone`, `map-pin`, `building`, `door-open`, `layers`, `book`, `graduation-cap`

**UI**: `eye`, `eye-off`, `refresh-cw`, `loader`, `more-vertical`, `more-horizontal`, `external-link`, `link`, `share`, `table`, `grid`, `list`

## 🚀 Uso Rápido

### 1. Hook de API (`use-api.service.ts`)

```typescript
import { UseApiService } from '@shared/hooks/use-api.service';

@Component({...})
export class MyComponent {
  // Inyectar el servicio
  private api = inject(UseApiService);
  
  // Crear API hook para un endpoint
  users = this.api.for<User>('/api/v1/user-profiles');

  ngOnInit() {
    // GET all
    this.users.getAll().subscribe(data => console.log(data));
    
    // GET by ID
    this.users.getById(1).subscribe(user => console.log(user));
    
    // POST create
    this.users.create({ name: 'Nuevo' }).subscribe(...);
    
    // PUT update
    this.users.update(1, { name: 'Actualizado' }).subscribe(...);
    
    // DELETE
    this.users.delete(1).subscribe(...);
  }
}
```

### 2. Componentes Reutilizables

```typescript
import {
  DataTableComponent,
  ModalComponent,
  StatusBadgeComponent,
  PageHeaderComponent,
  SearchFilterComponent,
  ConfirmDialogComponent
} from '@shared';

@Component({
  imports: [
    DataTableComponent,
    ModalComponent,
    StatusBadgeComponent,
    // ...
  ]
})
```

#### DataTableComponent

```html
<app-data-table
  [columns]="columns"
  [data]="users"
  [actions]="actions"
  [loading]="isLoading"
  emptyMessage="No hay usuarios"
  emptyIcon="users"
/>
```

```typescript
columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'email', label: 'Email' },
  { 
    key: 'isActive', 
    label: 'Estado', 
    type: 'badge',
    render: (val) => val ? 'Activo' : 'Inactivo'
  },
  { key: 'createdAt', label: 'Fecha', type: 'date' }
];

actions = [
  { label: 'Editar', icon: 'edit', action: (u) => this.edit(u), variant: 'primary' },
  { label: 'Eliminar', icon: 'trash-2', action: (u) => this.delete(u), variant: 'danger' }
];
```

#### ModalComponent

```html
<app-modal
  [isOpen]="showModal"
  title="Nuevo Usuario"
  (closed)="showModal = false"
>
  <!-- Contenido del modal -->
  <form>...</form>
  
  <div modal-footer>
    <button (click)="showModal = false">Cancelar</button>
    <button (click)="save()">Guardar</button>
  </div>
</app-modal>
```

#### StatusBadgeComponent

```html
<app-status-badge 
  [status]="user.isActive"
  trueLabel="Activo"
  falseLabel="Inactivo"
  size="sm"
/>
```

#### ConfirmDialogComponent

```html
<app-confirm-dialog
  [isOpen]="showDelete"
  title="Eliminar"
  [message]="'¿Eliminar usuario?'"
  [itemName]="user.name"
  variant="danger"
  (confirm)="doDelete()"
  (cancel)="showDelete = false"
/>
```

#### PageHeaderComponent

```html
<app-page-header
  title="Usuarios"
  subtitle="Gestión de usuarios del sistema"
  icon="users"
  [backRoute]="'/dashboard'"
>
  <button class="btn-primary">
    <app-icon name="plus" size="sm" />
    Nuevo
  </button>
</app-page-header>
```

#### SearchFilterComponent

```html
<app-search-filter
  [showSearch]="true"
  [showStatusFilter]="true"
  searchPlaceholder="Buscar..."
  [filters]="categoryFilters"
  (search)="onSearch($event)"
  (refresh)="load()"
/>
```

## 🎯 Beneficios

1. **Menos boilerplate**: El hook `UseApi` maneja loading, errores y estado automáticamente
2. **Signals**: Estado reactivo y eficiente con Angular Signals
3. **Componentes tipados**: TypeScript estricto para mejor DX
4. **CSS scoped**: Estilos encapsulados que no afectan otros componentes
5. **Accesibilidad**: Componentes con soporte para keyboard y screen readers

## 📝 Tips

### Para migrar componentes existentes:

1. Reemplazar `isLoading` y `error` con `api.loading$()` y `api.error$()`
2. Usar `api.listData$()` para arrays
3. Eliminar lógica repetitiva de subscribe/unsubscribe
4. Usar `ModalComponent` en lugar de diálogos inline

### Para crear nuevos componentes:

1. Usar `UseApi` para todas las llamadas HTTP
2. Preferir signals sobre BehaviorSubject
3. Componer con componentes existentes antes de crear nuevos
4. Mantener componentes pequeños y focaleados
