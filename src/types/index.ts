export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  createdAt: string;
}

export interface Medicine {
  id: string;
  name: string;
  time: string;
  slot: 'morning' | 'afternoon' | 'evening';
  imageUrl?: string;
  isDaily: boolean;
  userId: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface MedicineFormData {
  name: string;
  time: string;
  image?: File;
  isDaily: boolean;
}