export interface FacultyPolicy {
  idFacultyPolicy: number;
  idProfessionalSchool?: number;
  startTime: string;
  endTime: string;
  travelMarginMinutes: number;
  maxHoursPerDay: number;
  maxConsecutiveHours: number;
  allowSplit: boolean;
  minHoursAvailableMargin: number;
  isActive: boolean;
}

export interface FacultyPolicyRequest {
  idProfessionalSchool?: number;
  startTime: string;
  endTime: string;
  travelMarginMinutes?: number;
  maxHoursPerDay?: number;
  maxConsecutiveHours?: number;
  allowSplit?: boolean;
  minHoursAvailableMargin?: number;
  isActive?: boolean;
}