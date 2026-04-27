export interface IDentistNote {
  text: string;
  createdAt: Date;
  createdBy: string;
}

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: 'patient' | 'admin';
  dentistNotes?: IDentistNote[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAppointment {
  patient: string | IUser;
  date: Date;
  timeSlot: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  dentistNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAuthResponse {
  token: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
  };
}

export interface IBookAppointmentRequest {
  patientId: string;
  date: string;
  timeSlot: string;
  reason: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface IUpdateAppointmentRequest {
  status?: string;
  dentistNotes?: string;
}
