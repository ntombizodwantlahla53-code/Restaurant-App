import { useEffect, useState } from "react";
import {View,Text,ScrollView,TouchableOpacity,ActivityIndicator,Alert,StyleSheet,} from "react-native";
import { useSelector } from "react-redux";
import type { RootState } from "../Redux/store";

const API_URL = "http://localhost:3000/api";
interface AdminOrder {
  id: number;
  user_id: number;
  delivery_address: string;
  total: number;
  payment_status: string;
  order_status: string;
  payment_reference: string | null;
  created_at: string;
  name: string;
  surname: string;
  email: string;
  contact_number: string | null;
}
interface OrderItem {
  id: number;
  order_id: number;
  food_item_id: number;
  food_name: string;
  quantity: number;
  unit_price: number;
  options: any;
}
export default function AdminOrders() {
  const token = useSelector((state: RootState) => state.auth.token);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const getOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Error", data.message || "Could not load orders");
        return;
      }
      setOrders(data);
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server");
    } finally {
      setLoading(false);
    }
  };
  const getOrderDetails = async (orderId: number) => {
    try {
      const response = await fetch(`${API_URL}/admin/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Error", data.message || "Could not get order details");
        return;
      }
      setSelectedOrder(data.order);
      setOrderItems(data.items);
    } catch (error) {
      Alert.alert("Error", "Could not load order details");
    }
  };
  const updateStatus = async (orderId: number, status: string) => {
    try {
      const response = await fetch(
        `${API_URL}/admin/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_status: status,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Error", data.message || "Could not update order");
        return;
      }
      Alert.alert("Success", "Order status updated");
      setSelectedOrder(data.order);
      getOrders();
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server");
    }
  };
  useEffect(() => {
    getOrders();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading orders...</Text>
      </View>
    );
  }
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Order History</Text>
      {selectedOrder ? (
        <View>
          <TouchableOpacity style={styles.backButton}
            onPress={() => {
              setSelectedOrder(null);
              setOrderItems([]);
            }}>
            <Text style={styles.buttonText}>Back to Orders</Text>
          </TouchableOpacity>
          <Text style={styles.subHeading}>
            Order #{selectedOrder.id}
          </Text>
          <Text style={styles.text}>
            Customer: {selectedOrder.name} {selectedOrder.surname}
          </Text>
          <Text style={styles.text}>Email: {selectedOrder.email}</Text>
          <Text style={styles.text}>
            Contact: {selectedOrder.contact_number || "Not provided"}
          </Text>
          <Text style={styles.text}>
            Delivery address: {selectedOrder.delivery_address}
          </Text>
          <Text style={styles.text}>
            Total: R{Number(selectedOrder.total).toFixed(2)}
          </Text>
          <Text style={styles.text}>
            Payment: {selectedOrder.payment_status}
          </Text>
          <Text style={styles.text}>
            Order status: {selectedOrder.order_status}
          </Text>
          <Text style={styles.subHeading}>Items</Text>

          {orderItems.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.text}>{item.food_name}</Text>
              <Text style={styles.text}>Quantity: {item.quantity}</Text>
              <Text style={styles.text}>
                Price: R{Number(item.unit_price).toFixed(2)}
              </Text>
              <Text style={styles.text}>
                Options: {JSON.stringify(item.options || [])}
              </Text>
            </View>
          ))}
          <Text style={styles.subHeading}>Update Order Status</Text>

          {["pending", "processing", "completed", "cancelled"].map(
            (status) => (
              <TouchableOpacity key={status}
                style={styles.statusButton}
                onPress={() => updateStatus(selectedOrder.id, status)}>
                <Text style={styles.buttonText}>
                  Mark as {status}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>
      ) : (
        <>
          {orders.length === 0 ? (
            <Text style={styles.text}>No orders found.</Text>
          ) : (
            orders.map((order) => (
              <TouchableOpacity key={order.id}
                style={styles.card}
                onPress={() => getOrderDetails(order.id)}>
                <Text style={styles.subHeading}>
                  Order #{order.id}
                </Text>
                <Text style={styles.text}>
                  Customer: {order.name} {order.surname}
                </Text>
                <Text style={styles.text}>
                  Total: R{Number(order.total).toFixed(2)}
                </Text>
                <Text style={styles.text}>
                  Payment: {order.payment_status}
                </Text>
                <Text style={styles.text}>
                  Status: {order.order_status}
                </Text>
                <Text style={styles.link}>View Order Details</Text>
              </TouchableOpacity>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },
  subHeading: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  text: {
    fontSize: 15,
    marginBottom: 8,
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 12,
    borderRadius: 8,
  },
  backButton: {
    backgroundColor: "#555",
    padding: 12,
    borderRadius: 6,
    marginBottom: 15,
  },
  statusButton: {
    backgroundColor: "#333",
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  link: {
    color: "#8B4513",
    fontWeight: "bold",
    marginTop: 8,
  },
});