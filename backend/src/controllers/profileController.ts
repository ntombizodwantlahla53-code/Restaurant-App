import { Request, Response } from "express";
import {getUserProfile, updateUserProfile} from "../services/profileService";

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await getUserProfile(req.userId!);

    if (!user) {
      return res.status(404).json({
        message: "User profile not found"
      });
    }
    return res.status(200).json({
      message: "Profile loaded successfully",
      user
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not load profile"});
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, email, contact_number, address } = req.body;
    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required"
      });
    }
    const user = await updateUserProfile(req.userId!, {
      name, email, contact_number: contact_number || "", address: address || ""
    });
    if (!user) {
      return res.status(409).json({
        message: "Email is already being used by another account"
      });
    }
    return res.status(200).json({ message: "Profile updated successfully", user});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not update profile" });
  }
};