import pool from "../config/database";

export const getFoodCategories = async () => {
  const result = await pool.query(
    "SELECT * FROM food_categories ORDER BY id"
  );

  return result.rows;
};