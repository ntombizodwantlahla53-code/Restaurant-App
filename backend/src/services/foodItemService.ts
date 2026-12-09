import pool from "../config/database";

export const getFoodItems = async () => {
  const result = await pool.query(`
    SELECT
      food_items.*,
      food_categories.name AS category_name
    FROM food_items
    LEFT JOIN food_categories
      ON food_items.category_id = food_categories.id
    WHERE food_items.available = TRUE
    ORDER BY food_items.id
  `);

  return result.rows;
};
export const getAllFoodItems = async () => {
  const result = await pool.query(`
    SELECT food_items.*, food_categories.name AS category_name
    FROM food_items
    LEFT JOIN food_categories ON food_items.category_id = food_categories.id ORDER BY food_items.id`);
  return result.rows;
};
export const addFoodItem = async (
  category_id: number,
  name: string,
  description: string,
  price: number,
  image_url: string | null
) => {
  const result = await pool.query(
    `INSERT INTO food_items
    (category_id, name, description, price, image_url)
    VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [category_id, name, description || null, price, image_url]
  );
  return result.rows[0];
};

export const updateFoodItem = async (
  id: number,
  category_id: number,
  name: string,
  description: string,
  price: number,
  image_url: string | null,
  available: boolean
) => {
  const result = await pool.query(
    `UPDATE food_items
    SET category_id = $1, name = $2, description = $3, price = $4, image_url = $5, available = $6
    WHERE id = $7 RETURNING *`,
    [category_id, name, description || null, price, image_url, available, id]
  );
  return result.rows[0];
};

export const deleteFoodItem = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM food_items WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};