import pool from "../config/database";

export const getCart = async (userId: number) => {
  const result = await pool.query(
    `SELECT cart_items.id AS cart_item_id, cart_items.food_item_id, cart_items.quantity, cart_items.options,
       food_items.name, food_items.description, food_items.price,food_items.image_url FROM cart_items
     JOIN food_items ON cart_items.food_item_id = food_items.id
     WHERE cart_items.user_id = $1
     ORDER BY cart_items.id`,
    [userId]
  );
  return result.rows.map((item) => {
    const options = item.options || [];
    const extraPrice = options
      .filter((option: { included: boolean }) => !option.included)
      .reduce(
        (total: number, option: { price: number | string }) =>
          total + Number(option.price),
        0
      );
    const unitPrice = Number(item.price) + extraPrice;

    return {
      ...item,
      unit_price: unitPrice,
      subtotal: unitPrice * item.quantity
    };
  });
};
export const addCartItem = async (
  userId: number,
  foodItemId: number,
  quantity: number,
  optionIds: number[]
) => {
  const foodResult = await pool.query(
    `SELECT * FROM food_items
     WHERE id = $1 AND available = TRUE`,
    [foodItemId]
  );
  if (foodResult.rows.length === 0) {
    throw new Error("Food item not found or unavailable");
  }

  const uniqueOptionIds = [...new Set(optionIds)];
  let selectedOptions: {
    id: number;
    option_type: string;
    name: string;
    price: number;
    included: boolean;
  }[] = [];
  if (uniqueOptionIds.length > 0) {
    const optionsResult = await pool.query(
      `SELECT id, option_type, name, price, included FROM food_item_options
       WHERE id = ANY($1::int[])
         AND food_item_id = $2
         AND available = TRUE`,
      [uniqueOptionIds, foodItemId]
    );
    if (optionsResult.rows.length !== uniqueOptionIds.length) {
      throw new Error("One or more selected options are invalid");
    }
    selectedOptions = optionsResult.rows;
    const sideCount = selectedOptions.filter(
      (option) => option.option_type === "side"
    ).length;
    const drinkCount = selectedOptions.filter(
      (option) => option.option_type === "drink"
    ).length;
    if (sideCount > 2) {
      throw new Error("You can select a maximum of two sides");
    }
    if (drinkCount > 1) {
      throw new Error("You can select a maximum of one drink");
    }
  }
  const result = await pool.query(
    `INSERT INTO cart_items
      (user_id, food_item_id, quantity, options)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING *`,
    [userId, foodItemId, quantity, JSON.stringify(selectedOptions)]
  );
  return result.rows[0];
};
export const updateCartItemQuantity = async (
  userId: number,
  cartItemId: number,
  quantity: number
) => {
  const result = await pool.query(
    `UPDATE cart_items
     SET quantity = $1
     WHERE id = $2 AND user_id = $3
     RETURNING *`,
    [quantity, cartItemId, userId]
  );
  return result.rows[0];
};
export const removeCartItem = async (
  userId: number,
  cartItemId: number
) => {
  const result = await pool.query(
    `DELETE FROM cart_items
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [cartItemId, userId]
  );
  return result.rows[0];
};
export const clearCart = async (userId: number) => {
  await pool.query(
    "DELETE FROM cart_items WHERE user_id = $1",
    [userId]
  );
};