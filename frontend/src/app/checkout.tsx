import { useState } from "react";
import {View,Text,TextInput,Pressable,ScrollView,StyleSheet,Alert,Linking} from "react-native";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../Redux/store";
import type {CheckoutRequest,CheckoutResponse} from "../types/orderTypes";

const API_URL = "http://localhost:3000/api/orders";
export default function Checkout() {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const items = useSelector((state: RootState) => state.cart.items);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || "");
  const [loading, setLoading] = useState(false);
  const total = items.reduce((sum, item) => sum + Number(item.subtotal),0
  );
  const placeOrder = async () => {
    if (!token) {
      router.replace("/login");
      return;
    }
    if (!deliveryAddress.trim()) {
      Alert.alert("Missing Address", "Please enter your delivery address.");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Empty Cart", "Please add items to your cart first.");
      router.replace("/cart");
      return;
    }
    setLoading(true);

    try {
      const checkoutData: CheckoutRequest = {
        delivery_address: deliveryAddress
      };
      const response = await fetch(`${API_URL}/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(checkoutData)
      });
      const data: CheckoutResponse = await response.json();
      if (!response.ok) {
        Alert.alert("Checkout Failed", data.message || "Could not place order.");
        return;
      }
      await Linking.openURL(data.payment_url);
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };
  if (!token) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Please login to checkout.</Text>
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Checkout</Text>
        <Text style={styles.label}>Delivery Address</Text>
        <TextInput style={styles.input}
          value={deliveryAddress}
          onChangeText={setDeliveryAddress}
          placeholder="Enter delivery address"
          multiline/>
        <Text style={styles.sectionHeading}>Order Summary</Text>
        {items.map((item) => (
          <View key={item.cart_item_id} style={styles.item}>
            <Text style={styles.itemName}>
              {item.name} x {item.quantity}
            </Text>
            <Text style={styles.itemPrice}>
              R {Number(item.subtotal).toFixed(2)}
            </Text>
          </View>
        ))}
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalAmount}>R {total.toFixed(2)}</Text>
        </View>
        <Text style={styles.paymentInfo}>
          You will be redirected to Paystack to complete your payment.
        </Text>

        <Pressable style={styles.button}
          onPress={placeOrder}
          disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? "Processing..." : "Place Order and Pay"}
          </Text>
        </Pressable>

        <Pressable style={styles.backButton}
          onPress={() => router.back()}>
          <Text style={styles.backText}>Back to Cart</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    padding: 20
  },
  content: {
    width: "100%",
    maxWidth: 500
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0B132B",
    marginBottom: 25
  },
  label: {
    color: "#0B132B",
    fontWeight: "bold",
    marginBottom: 8
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    padding: 14,
    minHeight: 90,
    textAlignVertical: "top",
    marginBottom: 25
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B132B",
    marginBottom: 15
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 8,
    marginBottom: 8
  },
  itemName: {
    color: "#0B132B",
    flex: 1
  },
  itemPrice: {
    color: "#0B132B",
    fontWeight: "bold",
    marginLeft: 10
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: "#DDDDDD",
    paddingTop: 18,
    marginTop: 15
  },
  totalText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B132B"
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B132B"
  },
  paymentInfo: {
    color: "#666666",
    marginTop: 20,
    marginBottom: 10
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 15
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },
  backButton: {
    alignItems: "center",
    marginTop: 20
  },
  backText: {
    color: "#7652C8",
    fontWeight: "bold"
  },
  message: {
    color: "#666666",
    fontSize: 16
  }
});