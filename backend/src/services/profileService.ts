import pool from "../config/database";

export const getUserProfile = async (userId: number) => {
  const result = await pool.query(
    `SELECT id, name, surname, email, contact_number, address, role
     FROM users
     WHERE id = $1`,
    [userId]
  );
  return result.rows[0] || null;
};
export const updateUserProfile = async (
  userId: number,
  profile: {
    name: string;
    email: string;
    contact_number: string;
    address: string;
  }
) => {
  const existingEmail = await pool.query(
    `SELECT id FROM users
     WHERE email = $1 AND id != $2`,
    [profile.email.toLowerCase(), userId]
  );
  if (existingEmail.rows.length > 0) {
    return null;
  }
  const result = await pool.query(
    `UPDATE users
     SET name = $1, email = $2, contact_number = $3, address = $4
     WHERE id = $5
     RETURNING id, name, surname, email, contact_number, address, role`,
    [
      profile.name,
      profile.email.toLowerCase(),
      profile.contact_number,
      profile.address,
      userId
    ]
  );
  return result.rows[0] || null;
};