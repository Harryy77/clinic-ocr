export type UserRole = "admin" | "doctor" | "staff";

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface CreateTeamMemberInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateTeamMemberInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}
