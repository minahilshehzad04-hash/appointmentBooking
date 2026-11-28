export type UserRole = "admin" | "doctor" | "patient";

export type AppointmentStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled";

export type DoctorApprovalStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface Doctor {
  id: number;
  user_id: number;
  qualification: string | null;
  specialization: string | null;
  experience_years: number;
  license_number: string | null;
  consultation_fee: number;
  clinic_address: string | null;
  bio?: string | null;
  approval_status: DoctorApprovalStatus;
  user?: User;
}

export interface TimeSlot {
  id: number;
  doctor_id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: "available" | "booked";
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  time_slot_id: number;
  reason?: string;
  status: AppointmentStatus;
  doctor_notes?: string;
  patient?: User;
  doctor?: Doctor;
  time_slot?: TimeSlot;
  created_at?: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface ApiResponse<T> {
  message?: string;
  data: T;
}
