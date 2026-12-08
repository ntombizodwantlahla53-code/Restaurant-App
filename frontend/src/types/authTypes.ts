export interface User {
  id: number;
  name: string;
  surname: string;
  email: string;
  contact_number: string | null;
  address: string | null;
  role: "customer" | "admin";
}