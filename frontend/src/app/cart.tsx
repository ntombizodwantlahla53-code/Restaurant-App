import { useEffect } from "react";
import {View,Text,Image,Pressable,ScrollView,StyleSheet} from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../Redux/store";
import {loadCart,updateCartItemQuantity,removeCartItem,clearCart} from "../features/cartSlice";

export default function Cart() {
  const dispatch = useDispatch<AppDispatch>();
  const items = useSelector((state: RootState) => state.cart.items);
  const loading = useSelector((state: RootState) => state.cart.loading);
  const error = useSelector((state: RootState) => state.cart.error);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    dispatch(loadCart());
  }, [dispatch, token]);
  const total = items.reduce(
    (sum, item) => sum + Number(item.subtotal),
    0
  );
  const changeQuantity = (id: number, quantity: number) => {
    if (quantity < 1) {
      return;
    }
    dispatch(updateCartItemQuantity({ id, quantity })).then((result) => {
      if (updateCartItemQuantity.fulfilled.match(result)) {
        dispatch(loadCart());
      }
    });
  };
  const removeItem = (id: number) => {
    dispatch(removeCartItem(id));
  };
  const removeAllItems = () => {
    dispatch(clearCart());
  };
  if (!token) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Please login to view your cart.</Text>
      </View>
    );
  }
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>My Cart</Text>
        {loading && <Text style={styles.message}>Loading cart...</Text>}
        {error && <Text style={styles.error}>{error}</Text>}
        {!loading && items.length === 0 && (
          <View>
            <Text style={styles.message}>Your cart is empty.</Text>

            <Pressable style={styles.button}
              onPress={() => router.replace("/home")}>
              <Text style={styles.buttonText}>Browse Menu</Text>
            </Pressable>
          </View>
        )}
        {items.map((item) => (
          <View key={item.cart_item_id} style={styles.itemCard}>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }}
                style={styles.foodImage}/>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}

            <View style={styles.itemDetails}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.price}>
                R {Number(item.unit_price).toFixed(2)} each
              </Text>

              {item.options?.map((option, index) => (
                <Text key={`${option.id}-${index}`}
                  style={styles.option}>
                  {option.name}
                  {!option.included &&
                    ` (+R ${Number(option.price).toFixed(2)})`}
                </Text>
              ))}

              <View style={styles.quantityContainer}>
                <Pressable style={styles.quantityButton}
                  onPress={() =>
                    changeQuantity(item.cart_item_id, item.quantity - 1)
                  }>
                  <Text style={styles.quantityButtonText}>-</Text>
                </Pressable>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <Pressable style={styles.quantityButton}
                  onPress={() =>
                    changeQuantity(item.cart_item_id, item.quantity + 1)
                  }>
                  <Text style={styles.quantityButtonText}>+</Text>
                </Pressable>
              </View>

              <Text style={styles.subtotal}>
                Subtotal: R {Number(item.subtotal).toFixed(2)}
              </Text>

              <Pressable onPress={() => removeItem(item.cart_item_id)}>
                <Text style={styles.removeText}>Remove item</Text>
              </Pressable>
            </View>
          </View>
        ))}
        {items.length > 0 && (
          <View style={styles.totalContainer}>
            <Text style={styles.total}>
              Total: R {total.toFixed(2)}
            </Text>

            <Pressable style={styles.clearButton}
              onPress={removeAllItems}>
              <Text style={styles.buttonText}>Clear Cart</Text>
            </Pressable>

            <Pressable style={styles.button}
              onPress={() => router.push("/home")}>
              <Text style={styles.buttonText}>Continue Shopping</Text>
            </Pressable>

            <Pressable style={styles.checkoutButton}
              onPress={() => router.push("/checkout")}>
              <Text style={styles.buttonText}>Proceed to Checkout</Text>
            </Pressable>
          </View>
        )}
        <Pressable style={styles.backButton}
          onPress={() => router.replace("/home")}>
          <Text style={styles.backText}>Back to Menu</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5"
  },
  content: {
    padding: 20
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0B132B",
    marginBottom: 20
  },
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15
  },
  foodImage: {
    width: "100%",
    height: 180,
    borderRadius: 8
  },
  imagePlaceholder: {
    height: 120,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8
  },
  placeholderText: {
    color: "#666666"
  },
  itemDetails: {
    paddingTop: 12
  },
  foodName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B132B"
  },
  price: {
    color: "#666666",
    marginTop: 5
  },
  option: {
    color: "#666666",
    marginTop: 4
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 12
  },
  quantityButton: {
    backgroundColor: "#7652C8",
    width: 35,
    height: 35,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center"
  },
  quantityButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold"
  },
  quantity: {
    color: "#0B132B",
    fontSize: 18,
    fontWeight: "bold"
  },
  subtotal: {
    color: "#0B132B",
    fontWeight: "bold",
    marginTop: 12
  },
  removeText: {
    color: "#C0392B",
    fontWeight: "bold",
    marginTop: 12
  },
  totalContainer: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 10,
    marginTop: 10
  },
  total: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0B132B",
    marginBottom: 15
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12
  },
  clearButton: {
    backgroundColor: "#C0392B",
    padding: 14,
    borderRadius: 8,
    alignItems: "center"
  },
  checkoutButton: {
    backgroundColor: "#0B132B",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },
  backButton: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20
  },
  backText: {
    color: "#7652C8",
    fontWeight: "bold"
  },
  message: {
    color: "#666666",
    fontSize: 16,
    marginVertical: 15
  },
  error: {
    color: "#C0392B",
    marginBottom: 12
  }
});