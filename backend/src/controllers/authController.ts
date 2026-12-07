import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/authService";

export const register = async (req: Request, res: Response) => {
  try {
    const {name,surname,email,password,contact_number,address} = req.body;
    if (!name || !surname || !email || !password) {
      return res.status(400).json({ message: "Please fill in all required fields" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters"});
    }
    const user = await registerUser({ name, surname, email, password, contact_number, address });
    if (!user) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    return res.status(201).json({ message: "Account created successfully", user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter your email and password"
      });
    }
    const result = await loginUser(email, password);

    if (!result) {
      return res.status(401).json({ message: "Invalid email or password"});
    }
    return res.status(200).json({ message: "Login successful", token: result.token, user: result.user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Login failed" });
  }
};