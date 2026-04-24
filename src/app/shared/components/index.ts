/**
 * Componentes compartidos reutilizables
 * 
 * Estos componentes son genéricos y pueden usarse en cualquier parte de la aplicación.
 * Basados en el diseño de Figma (OrbixV3) pero adaptados a Angular 19 con TailwindCSS.
 */

// Stepper para wizards y flujos multi-paso
export { StepperComponent, Step } from './stepper/stepper.component';

// Drag & Drop para archivos
export { 
  FileDropzoneComponent, 
  FileDropEvent 
} from './file-dropzone/file-dropzone.component';

// Lista de archivos con estados
export { 
  FileListComponent, 
  FileItem 
} from './file-list/file-list.component';

// Card de progreso para procesos
export { 
  ProgressCardComponent, 
  ProgressStep 
} from './progress-card/progress-card.component';

// Tarjetas de estadísticas
export { 
  StatCardComponent, 
  StatTrend 
} from './stat-card/stat-card.component';

// Layout con sidebar colapsable
export { 
  SidebarLayoutComponent, 
  NavItem, 
  UserProfile 
} from './sidebar-layout/sidebar-layout.component';

// Panel lateral tipo drawer
export { 
  SlidePanelComponent, 
  PanelSize, 
  PanelPosition 
} from './slide-panel/slide-panel.component';

// Panel de filtros reutilizable
export { 
  FilterPanelComponent, 
  FilterGroup, 
  FilterOption, 
  FilterValue 
} from './filter-panel/filter-panel.component';

// Grilla de horarios
export { 
  ScheduleGridComponent, 
  ScheduleEntry, 
  ScheduleType, 
  TimeSlot, 
  ScheduleConfig 
} from './schedule-grid/schedule-grid.component';

// Badge/etiquetas
export { 
  BadgeComponent, 
  BadgeVariant, 
  BadgeSize 
} from './badge/badge.component';

// Exportar componentes existentes
export { DataTableComponent, TableColumn, TableAction } from './data-table/data-table.component';
export { PageHeaderComponent } from './page-header/page-header.component';
export { ModalComponent } from './modal/modal.component';
export { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
export { EmptyStateComponent } from './empty-state/empty-state.component';
export { LoaderComponent } from './loader/loader.component';
export { IconComponent } from './icon/icon.component';
export { StatusBadgeComponent } from './status-badge/status-badge.component';
export { SidebarComponent } from './sidebar/sidebar.component';
export { SearchFilterComponent } from './search-filter/search-filter.component';
