import { useEffect, useState } from "react";
import {View,Text,Image,Pressable,ScrollView,StyleSheet,Alert} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../Redux/store";
import {addItemToCart,loadCart} from "../features/cartSlice";

interface FoodOption {
  id: number;
  food_item_id: number;
  option_type: "side" | "drink" | "extra" | "ingredient";
  name: string;
  price: number | string;
  included: boolean;
  available: boolean;
}
export default function FoodItem() {
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useLocalSearchParams<{ id: string }>();
  const foodItems = useSelector((state: RootState) => state.food.foodItems
  );
  const token = useSelector(
    (state: RootState) => state.auth.token
  );
  const item = foodItems.find(
    (food) => food.id === Number(id)
  );
  const [quantity, setQuantity] = useState(1);
  const [options, setOptions] = useState<FoodOption[]>([]);
  const [selectedSides, setSelectedSides] = useState<number[]>([]);
  const [selectedDrink, setSelectedDrink] = useState<number | null>(null);
  const [selectedExtras, setSelectedExtras] = useState<number[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<number[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [optionsError, setOptionsError] = useState("");

  useEffect(() => {
    const fetchOptions = async () => {
      if (!item) {
        return;
      }
      try {
        setLoadingOptions(true);
        setOptionsError("");

        const response = await fetch( `http://localhost:3000/api/food/items/${item.id}/options`
        );
        if (!response.ok) {
          throw new Error("Could not load food options");
        }
        const data: FoodOption[] = await response.json();

        setOptions(data);
        setSelectedIngredients(
          data
            .filter(
              (option) =>
                option.option_type === "ingredient" &&
                option.available
            )
            .map((option) => option.id)
        );
      } catch (error) {
        setOptionsError("Could not load food options.");
      } finally {
        setLoadingOptions(false);
      }
    };
    fetchOptions();
  }, [item?.id]);
  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Food item not found</Text>
        <Pressable style={styles.button}
          onPress={() => router.replace("/home")}>
          <Text style={styles.buttonText}>Back to Menu</Text>
        </Pressable>
      </View>
    );
  }
  const sides = options.filter(
    (option) => option.option_type === "side" && option.available
  );
  const drinks = options.filter(
    (option) => option.option_type === "drink" && option.available
  );
  const extras = options.filter(
    (option) => option.option_type === "extra" && option.available
  );
  const ingredients = options.filter(
    (option) => option.option_type === "ingredient" && option.available
  );
  const increaseQuantity = () => {
    setQuantity((currentQuantity) => currentQuantity + 1);
  };
  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((currentQuantity) => currentQuantity - 1);
    }
  };
  const toggleSide = (optionId: number) => {
    setSelectedSides((currentSides) => {
      if (currentSides.includes(optionId)) {
        return currentSides.filter((id) => id !== optionId);
      }
      if (currentSides.length >= 2) {
        Alert.alert( "Side limit", "You can select a maximum of two sides");
        return currentSides;
      }
      return [...currentSides, optionId];
    });
  };
  const toggleDrink = (optionId: number) => {
    setSelectedDrink((currentDrink) =>
      currentDrink === optionId ? null : optionId
    );
  };
  const toggleExtra = (optionId: number) => {
    setSelectedExtras((currentExtras) =>
      currentExtras.includes(optionId)
        ? currentExtras.filter((id) => id !== optionId)
        : [...currentExtras, optionId]
    );
  };
  const toggleIngredient = (optionId: number) => {
    setSelectedIngredients((currentIngredients) =>
      currentIngredients.includes(optionId)
        ? currentIngredients.filter((id) => id !== optionId)
        : [...currentIngredients, optionId]
    );
  };
  const selectedOptionIds = [
    ...selectedSides,
    ...(selectedDrink === null ? [] : [selectedDrink]),
    ...selectedExtras,
    ...selectedIngredients
  ];
  const additionalPrice = options
    .filter(
      (option) =>
        selectedOptionIds.includes(option.id) && !option.included
    )
    .reduce(
      (total, option) => total + Number(option.price),
      0
    );

  const unitPrice = Number(item.price) + additionalPrice;
  const totalPrice = unitPrice * quantity;

  const addToCart = async () => {
    if (!token) {
      Alert.alert( "Login required", "Please login before adding food to your cart",
        [
          {
            text: "Login",
            onPress: () => router.push("/login")
          },
          {
            text: "Cancel",
            style: "cancel"
          }
        ]
      );
      return;
    }

    try {
      setAddingToCart(true);

      await dispatch(
        addItemToCart({
          food_item_id: item.id,
          quantity,
          option_ids: selectedOptionIds
        })
      ).unwrap();

      await dispatch(loadCart()).unwrap();

      Alert.alert( "Added to Cart", `${item.name} has been added to your cart`,
        [
          {
            text: "Continue Shopping",
            style: "cancel"
          },
          {
            text: "View Cart",
            onPress: () => router.push("/cart")
          }
        ]
      );
    } catch (error) {
      Alert.alert( "Could not add item",
        typeof error === "string"
          ? error
          : "Something went wrong. Please try again later"
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const renderOption = (
    option: FoodOption,
    selected: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={option.id}
      style={styles.optionRow}
      onPress={onPress}
    >
      <View style={styles.optionInformation}>
        <Text style={styles.optionName}>{option.name}</Text>
        <Text style={styles.optionPrice}>
          {option.included
            ? "Included"
            : `+ R ${Number(option.price).toFixed(2)}`}
        </Text>
      </View>

      <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
        {selected && <Text style={styles.checkmark}>✓</Text>}
      </View>
    </Pressable>
  );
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
        <Text style={styles.category}>{item.category_name}</Text>
        <Text style={styles.heading}>Description</Text>
        <Text style={styles.description}>
          {item.description || "No description available"}
        </Text>

        <Text style={styles.price}>
          R {Number(item.price).toFixed(2)}
        </Text>

        {loadingOptions && (
          <Text style={styles.message}>Loading food options...</Text>
        )}
        {optionsError !== "" && (
          <Text style={styles.error}>{optionsError}</Text>
        )}
        {!loadingOptions && !optionsError && (
          <>
            {sides.length > 0 && (
              <View>
                <Text style={styles.heading}>Choose Your Sides</Text>
                <Text style={styles.helperText}>
                  Select a maximum of two sides.
                </Text>
                {sides.map((option) =>
                  renderOption(
                    option,
                    selectedSides.includes(option.id),
                    () => toggleSide(option.id)
                  )
                )}
              </View>
            )}
            {drinks.length > 0 && (
              <View>
                <Text style={styles.heading}>Choose Your Drink</Text>
                {drinks.map((option) =>
                  renderOption(
                    option,
                    selectedDrink === option.id,
                    () => toggleDrink(option.id)
                  )
                )}
              </View>
            )}
            {extras.length > 0 && (
              <View>
                <Text style={styles.heading}>Extras</Text>
                {extras.map((option) =>
                  renderOption(
                    option,
                    selectedExtras.includes(option.id),
                    () => toggleExtra(option.id)
                  )
                )}
              </View>
            )}
            {ingredients.length > 0 && (
              <View>
                <Text style={styles.heading}>Ingredients</Text>
                <Text style={styles.helperText}>
                  Unselect ingredients you do not want.
                </Text>
                {ingredients.map((option) =>
                  renderOption(
                    option,
                    selectedIngredients.includes(option.id),
                    () => toggleIngredient(option.id)
                  )
                )}
              </View>
            )}
          </>
        )}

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

        <Pressable style={styles.button}
          onPress={addToCart}
          disabled={loadingOptions || optionsError !== "" || addingToCart}>
          <Text style={styles.buttonText}>
            {addingToCart ? "Adding..." : "Add to Cart"}
          </Text>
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
  helperText: {
    color: "#666666",
    marginBottom: 10
  },
  optionRow: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  optionInformation: {
    flex: 1
  },
  optionName: {
    color: "#0B132B",
    fontSize: 16,
    fontWeight: "500"
  },
  optionPrice: {
    color: "#666666",
    marginTop: 4
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: "#7652C8",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10
  },
  checkboxSelected: {
    backgroundColor: "#7652C8"
  },
  checkmark: {
    color: "#FFFFFF",
    fontWeight: "bold"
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
    color: "#666666",
    marginTop: 15
  },
  error: {
    color: "red",
    marginTop: 15
  }
});