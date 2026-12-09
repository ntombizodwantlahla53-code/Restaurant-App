import pool from "../config/database";

export const getFoodCategories = async () => {
  const result = await pool.query(
    "SELECT * FROM food_categories ORDER BY id"
  );
  
  return result.rows;
};
export const addFoodCategory = async (name: string) => {
  const result = await pool.query(
    "INSERT INTO food_categories (name) VALUES ($1) RETURNING *",
    [name]
  );
  return result.rows[0];
};

export const updateFoodCategory = async (
  id: number,
  name: string
) => {
  const result = await pool.query(
    "UPDATE food_categories SET name = $1 WHERE id = $2 RETURNING *",
    [name, id]
  );
  return result.rows[0];
};

export const deleteFoodCategory = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM food_categories WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};