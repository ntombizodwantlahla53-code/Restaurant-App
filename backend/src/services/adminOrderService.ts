import pool from "../config/database";

export const getAllOrders = async () => {
  const result = await pool.query(`
    SELECT orders.*, users.name, users.surname, users.email, users.contact_number
    FROM orders
    LEFT JOIN users ON orders.user_id = users.id
    ORDER BY orders.created_at DESC`);
  return result.rows;
};
export const getOrderItems = async (orderId: number) => {
  const result = await pool.query(
    `SELECT * FROM order_items
     WHERE order_id = $1
     ORDER BY id`,
    [orderId]
  );
  return result.rows;
};

export const updateOrderStatus = async (
  orderId: number,
  orderStatus: string
) => {
  const result = await pool.query(
    `UPDATE orders
     SET order_status = $1
     WHERE id = $2
     RETURNING *`,
    [orderStatus, orderId]
  );
  return result.rows[0];
};