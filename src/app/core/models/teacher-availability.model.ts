export interface TeacherAvailability {
  idAvailability: number;
  idTeacher: number;
  idWeekDay: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface TeacherAvailabilityRequest {
  idTeacher: number;
  idWeekDay: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}