/**
 * Sistema de roles basado en el diseño de Figma
 */

export type UserRole = 'director' | 'student' | 'teacher' | 'coordinator' | 'it-support' | 'admin';

export interface RoleCard {
  role: UserRole;
  label: string;
  description: string;
  icon: string; // Nombre del icono de Lucide
  color: string;
  bgGradient: string;
  borderColor: string;
  defaultUser: string;
  defaultEmail: string;
}

export const ROLES: RoleCard[] = [
  {
    role: 'director',
    label: 'Directora Asuntos Académicos',
    description: 'Gestión de cargas académicas, horarios y conflictos',
    icon: 'BookOpen',
    color: '#BFC621',
    bgGradient: 'from-[#1e3a5f] to-[#0f2040]',
    borderColor: 'border-[#BFC621]/40',
    defaultUser: 'Diana Sanchez',
    defaultEmail: 'd.sanchez@universidad.edu.pe',
  },
  {
    role: 'student',
    label: 'Alumno',
    description: 'Consulta de horarios, reserva de ambientes y notificaciones',
    icon: 'GraduationCap',
    color: '#2563eb',
    bgGradient: 'from-[#1e40af] to-[#1d4ed8]',
    borderColor: 'border-blue-400/40',
    defaultUser: 'Carlos Rivera',
    defaultEmail: 'c.rivera@est.universidad.edu.pe',
  },
  {
    role: 'teacher',
    label: 'Docente',
    description: 'Visualización de horarios de clases y reserva de ambientes',
    icon: 'Users',
    color: '#7c3aed',
    bgGradient: 'from-[#5b21b6] to-[#6d28d9]',
    borderColor: 'border-purple-400/40',
    defaultUser: 'Dr. Carlos Mendoza',
    defaultEmail: 'c.mendoza@universidad.edu.pe',
  },
  {
    role: 'coordinator',
    label: 'Coordinador de Ambientes',
    description: 'Gestión de ambientes, recursos e incidencias del campus',
    icon: 'Building2',
    color: '#059669',
    bgGradient: 'from-[#065f46] to-[#047857]',
    borderColor: 'border-emerald-400/40',
    defaultUser: 'Miguel Torres',
    defaultEmail: 'm.torres@universidad.edu.pe',
  },
  {
    role: 'it-support',
    label: 'Soporte TI',
    description: 'Gestión de laboratorios de computación y recursos tecnológicos',
    icon: 'Monitor',
    color: '#0284c7',
    bgGradient: 'from-[#0c4a6e] to-[#0369a1]',
    borderColor: 'border-sky-400/40',
    defaultUser: 'Ana García',
    defaultEmail: 'a.garcia@universidad.edu.pe',
  },
  {
    role: 'admin',
    label: 'Administrador del Sistema',
    description: 'Gestión global de usuarios, roles, cursos, ambientes y políticas',
    icon: 'ShieldCheck',
    color: '#7c3aed',
    bgGradient: 'from-[#3b0764] to-[#4c1d95]',
    borderColor: 'border-violet-400/40',
    defaultUser: 'Roberto Salinas',
    defaultEmail: 'r.salinas@universidad.edu.pe',
  },
];

export function getRoleDashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
    'director': '/director',
    'student': '/student',
    'teacher': '/teacher',
    'coordinator': '/coordinator',
    'it-support': '/it-support',
    'admin': '/admin',
  };
  return paths[role] || '/login';
}

export function getRoleByEmail(email: string): UserRole | null {
  const role = ROLES.find(r => r.defaultEmail.toLowerCase() === email.toLowerCase());
  return role?.role || null;
}
