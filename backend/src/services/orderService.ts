import pool from "../config/database";

export const createOrder = async (
  userId: number,
  deliveryAddress: string
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const cartResult = await client.query(
      `SELECT cart_items.food_item_id, cart_items.quantity, cart_items.options,
        food_items.name, food_items.price
       FROM cart_items
       JOIN food_items ON cart_items.food_item_id = food_items.id
       WHERE cart_items.user_id = $1
       FOR UPDATE OF cart_items`,
      [userId]
    );
    if (cartResult.rows.length === 0) {
      throw new Error("Your cart is empty");
    }
    let total = 0;

    const orderItems = cartResult.rows.map((item) => {
      const options = item.options || [];
      const extraPrice = options
        .filter((option: { included: boolean }) => !option.included)
        .reduce(
          (sum: number, option: { price: number | string }) =>
            sum + Number(option.price),
          0
        );
      const unitPrice = Number(item.price) + extraPrice;
      total += unitPrice * item.quantity;
      return {
        food_item_id: item.food_item_id,
        food_name: item.name,
        quantity: item.quantity,
        unit_price: unitPrice,
        options
      };
    });
    const orderResult = await client.query(
      `INSERT INTO orders
        (user_id, delivery_address, total, payment_status, order_status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, deliveryAddress, total, "pending", "pending"]
    );
    const order = orderResult.rows[0];
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items
          (order_id, food_item_id, food_name, quantity, unit_price, options)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
        [order.id,item.food_item_id,item.food_name,item.quantity,item.unit_price,JSON.stringify(item.options)]
      );
    }
    await client.query("COMMIT");
    return order;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
export const savePaymentReference = async (
  orderId: number,
  userId: number,
  reference: string
) => {
  const result = await pool.query(
    `UPDATE orders
     SET payment_reference = $1
     WHERE id = $2 AND user_id = $3
     RETURNING *`,
    [reference, orderId, userId]
  );
  return result.rows[0];
};
export const getOrderForPayment = async (
  orderId: number,
  userId: number
) => {
  const result = await pool.query(
    `SELECT * FROM orders
     WHERE id = $1 AND user_id = $2`,
    [orderId, userId]
  );
  return result.rows[0];
};
export const completeOrderPayment = async (
  orderId: number,
  userId: number,
  reference: string
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const orderResult = await client.query(
      `SELECT * FROM orders
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [orderId, userId]
    );

    const order = orderResult.rows[0];
    if (!order || order.payment_reference !== reference) {
      throw new Error("Order or payment reference not found");
    }
    if (order.payment_status === "paid") {
      await client.query("COMMIT");
      return order;
    }
    await client.query(
      `UPDATE orders
       SET payment_status = 'paid',
     order_status = 'processing'
       WHERE id = $1 AND user_id = $2`,
      [orderId, userId]
    );
    await client.query( "DELETE FROM cart_items WHERE user_id = $1",
      [userId]
    );
    await client.query("COMMIT");
    return {
      ...order,
      payment_status: "paid",
      order_status: "processing"
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};