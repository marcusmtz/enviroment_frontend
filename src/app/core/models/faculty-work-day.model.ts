export interface FacultyWorkDay {
  idWorkDay: number;
  idFacultyPolicy?: number;
  idProfessionalSchool?: number;
  idWeekDay: number;
  isWorkDay: boolean;
}

export interface FacultyWorkDayRequest {
  idFacultyPolicy?: number;
  idProfessionalSchool?: number;
  idWeekDay: number;
  isWorkDay: boolean;
}