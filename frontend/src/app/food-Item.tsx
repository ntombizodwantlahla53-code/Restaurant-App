import { useState } from "react";
import {View,Text,Image,Pressable,ScrollView,StyleSheet,Alert} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../Redux/store";

export default function FoodItem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const foodItems = useSelector((state: RootState) => state.food.foodItems);
  const item = foodItems.find((food) => food.id === Number(id));
  const [quantity, setQuantity] = useState(1);

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Food item not found</Text>
        <Pressable
          style={styles.button}
          onPress={() => router.replace("/home")}>
          <Text style={styles.buttonText}>Back to Menu</Text>
        </Pressable>
      </View>
    );
  }
  const totalPrice = Number(item.price) * quantity;
  const increaseQuantity = () => { setQuantity(quantity + 1);
  };
  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };
  const addToCart = () => {
    Alert.alert( "Not available yet", "Cart functionality will be added in the next step");
  };
  return (
    <ScrollView style={styles.container}>
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={styles.foodImage}/>
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>No Image</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.foodName}>{item.name}</Text>
        <Text style={styles.category}> {item.category_name}
        </Text>

        <Text style={styles.heading}>Description</Text>
        <Text style={styles.description}> {item.description || "No description available"}
        </Text>

        <Text style={styles.price}>
          R {Number(item.price).toFixed(2)}
        </Text>

        <Text style={styles.heading}>Quantity</Text>
        <View style={styles.quantityContainer}>
          <Pressable
            style={styles.quantityButton}
            onPress={decreaseQuantity}>
            <Text style={styles.quantityButtonText}>-</Text>
          </Pressable>
          <Text style={styles.quantity}>{quantity}</Text>
          <Pressable
            style={styles.quantityButton}
            onPress={increaseQuantity}>
            <Text style={styles.quantityButtonText}>+</Text>
          </Pressable>
        </View>

        <Text style={styles.total}>
          Total: R {totalPrice.toFixed(2)}
        </Text>

        <Pressable
          style={styles.button}
          onPress={addToCart}>
          <Text style={styles.buttonText}>Add to Cart</Text>
        </Pressable>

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
  foodImage: {
    width: "100%",
    height: 260
  },
  imagePlaceholder: {
    height: 260,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center"
  },
  placeholderText: {
    color: "#666666"
  },
  content: {
    padding: 20
  },
  foodName: {
    color: "#0B132B",
    fontSize: 26,
    fontWeight: "bold"
  },
  category: {
    color: "#7652C8",
    marginTop: 8
  },
  heading: {
    color: "#0B132B",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 25,
    marginBottom: 10
  },
  description: {
    color: "#666666",
    fontSize: 16,
    lineHeight: 24
  },
  price: {
    color: "#0B132B",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 20
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20
  },
  quantityButton: {
    backgroundColor: "#7652C8",
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center"
  },
  quantityButtonText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold"
  },
  quantity: {
    color: "#0B132B",
    fontSize: 20,
    fontWeight: "bold"
  },
  total: {
    color: "#0B132B",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20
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
    color: "#0B132B",
    textAlign: "center",
    margin: 20
  }
});