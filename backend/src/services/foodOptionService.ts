import pool from "../config/database";

export const getFoodItemOptions = async (foodItemId: number) => {
  const result = await pool.query(
    `SELECT * FROM food_item_options
     WHERE food_item_id = $1
       AND available = TRUE
     ORDER BY option_type, id`,
    [foodItemId]
  );
  return result.rows;
};
export const getAllFoodItemOptions = async (foodItemId: number) => {
  const result = await pool.query(
    `SELECT * FROM food_item_options
     WHERE food_item_id = $1
     ORDER BY option_type, id`,
    [foodItemId]
  );
  return result.rows;
};
export const addFoodItemOption = async (
  foodItemId: number,
  optionType: string,
  name: string,
  price: number,
  included: boolean
) => {
  const result = await pool.query(
    `INSERT INTO food_item_options (food_item_id, option_type, name, price, included)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [foodItemId, optionType, name, price, included]
  );
  return result.rows[0];
};
export const updateFoodItemOption = async (
  optionId: number,
  optionType: string,
  name: string,
  price: number,
  included: boolean,
  available: boolean
) => {
  const result = await pool.query(
    `UPDATE food_item_options
     SET option_type = $1, name = $2, price = $3, included = $4, available = $5
     WHERE id = $6 RETURNING *`,
    [optionType, name, price, included, available, optionId]
  );
  return result.rows[0];
};
export const deleteFoodItemOption = async (optionId: number) => {
  const result = await pool.query(
    `DELETE FROM food_item_options
     WHERE id = $1
     RETURNING *`,
    [optionId]
  );
  return result.rows[0];
};