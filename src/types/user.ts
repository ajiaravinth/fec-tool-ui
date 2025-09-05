export interface AppUser {
    id: string;
    name?: string;
    email?: string;
    displayName?: string;
    role: 'admin' | 'manager' | 'user';
  }