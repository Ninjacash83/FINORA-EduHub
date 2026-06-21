export interface Video {
  id: number;
  title: string;
  category: string;
  ytid: string;
  imageUrl?: string;
  documentUrl?: string;
}

export type UserRole = "User" | "Admin";

export interface UserSession {
  role: UserRole;
  isLoggedIn: boolean;
  username: string;
}
