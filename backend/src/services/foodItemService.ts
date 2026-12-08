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