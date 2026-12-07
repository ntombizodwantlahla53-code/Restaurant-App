export interface User {
  id: number;
  name: string;
  surname: string;
  email: string;
  password_hash: string;
  contact_number: string | null;
  address: string | null;
  role: "customer" | "admin";
}

