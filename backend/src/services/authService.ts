import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database";
import { User } from "../types/authTypes";

export const registerUser = async (user: {
  name: string;
  surname: string;
  email: string;
  password: string;
  contact_number?: string;
  address?: string;
}) => {
  const existingUser = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [user.email.toLowerCase()]
  );
  if (existingUser.rows.length > 0) {
    return null;
  }
  const passwordHash = await bcrypt.hash(user.password, 10);
  const result = await pool.query(
    `INSERT INTO users
    (name, surname, email, password_hash, contact_number, address)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, name, surname, email, contact_number, address, role`,
    [user.name,user.surname,user.email.toLowerCase(),passwordHash,user.contact_number || null,user.address || null]
  );
  return result.rows[0];
};
export const loginUser = async (email: string, password: string) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email.toLowerCase()]
  );
  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0] as User;
  const passwordMatch = await bcrypt.compare(
    password,
    user.password_hash
  );
  if (!passwordMatch) {
    return null;
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
  return {
    token,
    user: { id: user.id, name: user.name, surname: user.surname, email: user.email, contact_number: user.contact_number, address: user.address, role: user.role}
  };
};