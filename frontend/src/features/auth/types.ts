export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}
