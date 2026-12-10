import { useEffect, useState } from "react";
import {View,Text,Pressable,StyleSheet} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../Redux/store";
import type { PaymentVerificationResponse } from "../types/orderTypes";
import { loadCart } from "../features/cartSlice";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../Redux/store";

const API_URL = "http://localhost:3000/api/orders";
export default function PaymentCallback() {
  const { reference, trxref } = useLocalSearchParams<{
    reference?: string;
    trxref?: string;
  }>();
  const token = useSelector((state: RootState) => state.auth.token);
  const dispatch = useDispatch<AppDispatch>();
  const [message, setMessage] = useState("Verifying your payment...");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const verifyPayment = async () => {
      const paymentReference = reference || trxref;

      if (!token || !paymentReference) {
        setMessage("We could not verify this payment");
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(
          `${API_URL}/verify/${encodeURIComponent(paymentReference)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        const data: PaymentVerificationResponse = await response.json();
        if (!response.ok) {
          setMessage(data.message || "Payment verification failed");
          return;
        }
        if (data.order.payment_status === "paid") {
          setVerified(true);
          setMessage("Your payment was successful. Your order has been placed");
          dispatch(loadCart());
        } else {
          setMessage("Your payment has not been confirmed.");
        }
      } catch (error) {
        setMessage("Could not connect to the server to verify payment.");
      } finally {
        setLoading(false);
      }
    };
    verifyPayment();
  }, [reference, trxref, token, dispatch]);
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {loading ? "Checking Payment" : verified ? "Payment Successful" : "Payment Not Confirmed"}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {!loading && (
        <Pressable style={styles.button}
          onPress={() => router.replace(verified ? "/home" : "/cart")}>
          <Text style={styles.buttonText}>
            {verified ? "Continue to Home" : "Return to Cart"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 25
  },
  heading: {
    color: "#0B132B",
    fontSize: 25,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15
  },
  message: {
    color: "#666666",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 15,
    borderRadius: 8
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  }
});