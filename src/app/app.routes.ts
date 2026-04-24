import { Routes } from '@angular/router';
import { MainComponent } from './layout/main/main.component';
import { HomeComponent } from './home/home.component';
import { AuthLayoutComponent } from './features/auth-layout/auth-layout.component';
import { LoginComponent } from './features/auth-layout/login/login.component';
import { RegisterComponent } from './features/auth-layout/register/register.component';
import { RegisterSuccessComponent } from './features/auth-layout/register-success/register-success.component';
import { MenuComponent } from './features/menu/menu.component';
import { CargaAcademicaComponent } from './features/carga-academica/carga-academica.component';
import { ProximamenteComponent } from './features/proximamente/proximamente.component';
import { NotificacionesComponent } from './features/notificaciones/notificaciones.component';
import { ConfiguracionComponent } from './features/configuracion/configuracion.component';
import { EnvScreenComponent } from './features/env-screen/env-screen.component';
import { TypeEnvComponent } from './features/env-screen/type-env/type-env.component';
import { AmbienteComponent } from './features/env-screen/ambiente/ambiente.component';
import { BuildingComponent } from './features/env-screen/building/building.component';
import { FloorComponent } from './features/env-screen/floor/floor.component';
import { StateComponent } from './features/env-screen/state/state.component';
import { ResourcesStateComponent } from './features/resource-screen/resource-state/resource-state.component';
import { ResourceScreenComponent } from './features/resource-screen/resource-screen.component';
import { ResourceComponent } from './features/resource-screen/resource/resource.component';
import { ResourceTypeComponent } from './features/resource-screen/resource-type/resource-type.component';
import { ResourceCategoryComponent } from './features/resource-screen/resource-category/resource-category.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { UsersComponent } from './features/users/users.component';
import { UserDetailComponent } from './features/users/user-detail/user-detail.component';
import { UserManagementComponent } from './features/user-management/user-management.component';
import { ResourceEnvComponent } from './features/resource-env/resource-env.component';
import { CourseScreenComponent } from './features/course-screen/course-screen.component';
import { FacultyComponent } from './features/course-screen/faculty/faculty.component';
import { ProfessionalSchoolComponent } from './features/course-screen/professional-school/professional-school.component';
import { CycleComponent } from './features/course-screen/cycle/cycle.component';
import { GroupComponent } from './features/course-screen/group/group.component';
import { CourseComponent } from './features/course-screen/course/course.component';
import { TeacherComponent } from './features/course-screen/teacher/teacher.component';
import { CourseTypeComponent } from './features/course-screen/course-type/course-type.component';
import { PlanComponent } from './features/course-screen/plan/plan.component';
import { SchedulingManagementComponent } from './features/scheduling/scheduling-management/scheduling-management.component';
import { FacultyPolicyComponent } from './features/scheduling/faculty-policy/faculty-policy.component';
import { TeacherAvailabilityComponent } from './features/scheduling/teacher-availability/teacher-availability.component';
import { CourseAssignmentComponent } from './features/scheduling/course-assignment/course-assignment.component';

// Director Components (migrados desde Figma/React)
import { DirectorLayoutComponent } from './features/director/layout/director-layout.component';
import { UploadCenterComponent } from './features/director/pages/upload-center/upload-center.component';
import { ScheduleViewerComponent } from './features/director/pages/schedule-viewer/schedule-viewer.component';

// Dynamic Role Layout (sistema de roles dinámico)
import { DynamicRoleLayoutComponent } from './layout/dynamic-role-layout/dynamic-role-layout.component';

// Guards de permisos
import { PermissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
    ],
  },

  // Ruta independiente para register-success (pantalla completa)
  { path: 'register-success', component: RegisterSuccessComponent },

  {
    path: 'main',
    component: MainComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'menu', pathMatch: 'full' },
      { path: 'menu', component: MenuComponent },
      { path: 'home', component: HomeComponent },
      { path: 'carga-academica', component: CargaAcademicaComponent },
      { path: 'proximamente', component: ProximamenteComponent },
      { path: 'notificaciones', component: NotificacionesComponent },
      { path: 'configuracion', component: ConfiguracionComponent },
      { path: 'users', component: UsersComponent, canActivate: [adminGuard] },
      {
        path: 'users/:id',
        component: UserDetailComponent,
        canActivate: [adminGuard],
      },
      {
        path: 'user-management',
        component: UserManagementComponent,
        canActivate: [adminGuard],
      },

      // Env-creation con rutas hijas
      {
        path: 'env-creation',
        component: EnvScreenComponent,
        children: [
          { path: 'environment', component: AmbienteComponent },
          { path: 'type-environment', component: TypeEnvComponent },
          { path: 'buildings', component: BuildingComponent },
          { path: 'floors', component: FloorComponent },
          { path: 'states', component: StateComponent },
          { path: 'resource-state', component: ResourcesStateComponent },
        ],
      },

      // Res-creation con rutas hijas
      {
        path: 'res-creation',
        component: ResourceScreenComponent,
        children: [
          { path: 'resources', component: ResourceComponent },
          { path: 'states', component: ResourcesStateComponent },
          { path: 'types', component: ResourceTypeComponent },
          { path: 'categories', component: ResourceCategoryComponent },
        ],
      },
      { path: 'res-assign', component: ResourceEnvComponent },

      // Res-creation con rutas hijas
      {
        path: 'res-creation',
        component: ResourceScreenComponent,
        children: [
          { path: 'resources', component: ResourceComponent },
          { path: 'states', component: ResourcesStateComponent },
          { path: 'types', component: ResourceTypeComponent },
          { path: 'categories', component: ResourceCategoryComponent },
        ],
      },

      {
        path: 'course-creation',
        component: CourseScreenComponent,
        children: [
          {
            path: 'faculty',
            component: FacultyComponent,
          },
          {
            path: 'professional-school',
            component: ProfessionalSchoolComponent,
          },
          {
            path: 'cycle',
            component: CycleComponent,
          },
          {
            path: 'group',
            component: GroupComponent,
          },
          {
            path: 'course',
            component: CourseComponent,
          },
          {
            path: 'teacher',
            component: TeacherComponent,
          },
          {
            path: 'course-type',
            component: CourseTypeComponent,
          },
          {
            path: 'plan',
            component: PlanComponent,
          },
        ],
      },

// Scheduling Management
  {
    path: 'scheduling',
    component: SchedulingManagementComponent,
    children: [
      { path: 'policies', component: FacultyPolicyComponent },
      { path: 'teacher-availability', component: TeacherAvailabilityComponent },
      { path: 'course-assignments', component: CourseAssignmentComponent },
      { path: 'work-days', component: ProximamenteComponent },
    ],
  },
],
  },

  // Rutas por Rol (del diseño Figma)
  // Director - Con Layout Sidebar Colapsable
  {
    path: 'director',
    component: DirectorLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'upload', component: UploadCenterComponent },
      { path: 'schedules', component: ScheduleViewerComponent },
      { path: 'review', component: ProximamenteComponent },
      { path: 'requests', component: ProximamenteComponent },
      { path: 'conflicts', component: ProximamenteComponent },
    ],
  },

  // Student
  {
    path: 'student',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'schedule', component: ProximamenteComponent },
      { path: 'notifications', component: NotificacionesComponent },
    ],
  },

  // Teacher
  {
    path: 'teacher',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'schedule', component: ProximamenteComponent },
      { path: 'reserve', component: ProximamenteComponent },
      { path: 'notifications', component: NotificacionesComponent },
    ],
  },

  // Coordinator
  {
    path: 'coordinator',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'environments', component: EnvScreenComponent },
      { path: 'resources', component: ResourceScreenComponent },
      { path: 'incidents', component: ProximamenteComponent },
    ],
  },

  // IT Support
  {
    path: 'it-support',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'labs', component: ProximamenteComponent },
      { path: 'resources', component: ResourceScreenComponent },
      { path: 'incidents', component: ProximamenteComponent },
    ],
  },

  // Admin
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'users', component: UserManagementComponent },
      { path: 'roles', component: ProximamenteComponent },
      { path: 'courses', component: CourseScreenComponent },
      { path: 'environments', component: EnvScreenComponent },
      { path: 'resources', component: ResourceScreenComponent },
      { path: 'policies', component: SchedulingManagementComponent },
    ],
  },

  { path: '**', redirectTo: '' },
];
