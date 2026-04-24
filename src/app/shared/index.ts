// ============================================
// SHARED MODULE - Exports centralizados
// ============================================

// Hooks
export { UseApiService, UseApi } from './hooks/use-api.service';
export type { ApiResponse } from './hooks/use-api.service';

// Iconos (Lucide)
export { IconComponent } from './components/icon/icon.component';
export { IconService } from './components/icon/icons';
export type { IconName } from './components/icon/icons';

// Componentes reutilizables
export { DataTableComponent } from './components/data-table/data-table.component';
export type { TableColumn, TableAction } from './components/data-table/data-table.component';
export { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
export { StatusBadgeComponent } from './components/status-badge/status-badge.component';
export { EmptyStateComponent } from './components/empty-state/empty-state.component';
export { ModalComponent } from './components/modal/modal.component';
export { PageHeaderComponent } from './components/page-header/page-header.component';
export { SearchFilterComponent } from './components/search-filter/search-filter.component';
