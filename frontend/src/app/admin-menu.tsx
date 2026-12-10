import { useEffect, useState } from "react";
import {View,Text,TextInput,Pressable,ScrollView,StyleSheet} from "react-native";
import { router } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../Redux/store";
import { fetchHomeData } from "../features/foodSlice";

const API_URL = "http://localhost:3000/api/food";

export default function AdminMenu() {
  const dispatch = useDispatch<AppDispatch>();
  const { token, user } = useSelector((state: RootState) => state.auth);
  const { categories } = useSelector((state: RootState) => state.food);
  const [foodItems, setFoodItems] = useState<RootState["food"]["foodItems"]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [foodId, setFoodId] = useState<number | null>(null);
  const [foodName, setFoodName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [foodCategoryId, setFoodCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [available, setAvailable] = useState(true);
  const [message, setMessage] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
  const loadFoodItems = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/items`, {
        headers
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Could not load food items");
        return;
      }
      setFoodItems(data);
    } catch (error) {
      setMessage("Could not connect to the server");
    }
  };
  useEffect(() => {
    if (user?.role !== "admin" || !token) {
      router.replace("/home");
      return;
    }
    dispatch(fetchHomeData());
    loadFoodItems();
  }, []);
  const saveCategory = async () => {
    if (!categoryName.trim()) {
      setMessage("Enter a category name");
      return;
    }
    try {
      const url = categoryId
        ? `${API_URL}/categories/${categoryId}`
        : `${API_URL}/categories`;

      const response = await fetch(url, {
        method: categoryId ? "PUT" : "POST",
        headers,
        body: JSON.stringify({ name: categoryName })
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Could not save category");
        return;
      }
      setMessage(data.message);
      setCategoryName("");
      setCategoryId(null);

      dispatch(fetchHomeData());
    } catch (error) {
      setMessage("Could not connect to the server");
    }
  };
  const editCategory = (category: RootState["food"]["categories"][number]) => {
    setCategoryId(category.id);
    setCategoryName(category.name);
    setMessage("");
  };
  const removeCategory = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/categories/${id}`, {
        method: "DELETE",
        headers
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        dispatch(fetchHomeData());
      }
    } catch (error) {
      setMessage("Could not connect to the server");
    }
  };
const saveFoodItem = async () => {
    if (
      !foodName.trim() || !foodCategoryId || !price || !Number.isFinite(Number(price)) || Number(price) < 0
    ) {
      setMessage("Enter a food name, category ID and valid price");
      return;
    }
    const foodData = {
      category_id: Number(foodCategoryId),
      name: foodName,
      description,
      price: Number(price),
      image_url: imageUrl || null,
      available
    };
    try {
      const url = foodId
        ? `${API_URL}/items/${foodId}`
        : `${API_URL}/items`;
      const response = await fetch(url, {
        method: foodId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(foodData)
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Could not save food item");
        return;
      }
      setMessage(data.message);
      clearFoodForm();
      loadFoodItems();
      dispatch(fetchHomeData());
    } catch (error) {
      setMessage("Could not connect to the server");
    }
  };
  const editFoodItem = (item: RootState["food"]["foodItems"][number]) => {
    setFoodId(item.id);
    setFoodName(item.name);
    setDescription(item.description || "");
    setPrice(String(item.price));
    setFoodCategoryId(String(item.category_id));
    setImageUrl(item.image_url || "");
    setAvailable(item.available);
    setMessage("");
  };
  const removeFoodItem = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/items/${id}`, {
        method: "DELETE",
        headers
      });

      const data = await response.json();
      setMessage(data.message);
      if (response.ok) {
        loadFoodItems();
        dispatch(fetchHomeData());
      }
    } catch (error) {
      setMessage("Could not connect to the server");
    }
  };
  const clearFoodForm = () => {
    setFoodId(null);
    setFoodName("");
    setDescription("");
    setPrice("");
    setFoodCategoryId("");
    setImageUrl("");
    setAvailable(true);
  };
  if (user?.role !== "admin") {
    return null;
  }
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Menu Management</Text>
        <Text style={styles.subtitle}>Manage food categories and items</Text>

       <Pressable style={styles.backButton}
       onPress={() => router.replace("/home")}>
        <Text style={styles.backText}>Back to Home</Text>
        </Pressable>
        
        <Pressable style={styles.backButton}
        onPress={() => router.push("/admin-orders")}>
          <Text style={styles.backText}>View Order History</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        {!!message && <Text style={styles.message}>{message}</Text>}
        <Text style={styles.heading}>Food Categories</Text>
        <TextInput style={styles.input}
          placeholder="Category name"
          value={categoryName}
          onChangeText={setCategoryName}/>

        <Pressable style={styles.button} onPress={saveCategory}>
          <Text style={styles.buttonText}>
            {categoryId ? "Update Category" : "Add Category"}
          </Text>
        </Pressable>
        {categoryId !== null && (
          <Pressable style={styles.cancelButton}
            onPress={() => {
              setCategoryId(null);
              setCategoryName("");
            }}>
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </Pressable>
        )}
        {categories.map((category) => (
          <View style={styles.listItem} key={category.id}>
            <Text style={styles.itemName}>{category.name}</Text>

            <View style={styles.actions}>
              <Pressable onPress={() => editCategory(category)}>
                <Text style={styles.editText}>Edit</Text>
              </Pressable>

              <Pressable onPress={() => removeCategory(category.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))}
        <Text style={styles.heading}>Food Items</Text>
        <TextInput style={styles.input}
          placeholder="Food name"
          value={foodName}
          onChangeText={setFoodName}/>

        <TextInput style={styles.input}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          multiline/>

        <TextInput style={styles.input}
          placeholder="Price (e.g. 85.00)"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"/>
        <Text style={styles.label}>Choose a category ID:</Text>

        {categories.map((category) => (
          <Pressable key={category.id}
            style={[
              styles.categoryOption,
              foodCategoryId === String(category.id) &&
                styles.selectedCategory
            ]}
            onPress={() => setFoodCategoryId(String(category.id))}>
            <Text style={[
                styles.categoryOptionText,
                foodCategoryId === String(category.id) &&
                  styles.selectedCategoryText
              ]}>
              {category.id} - {category.name}
            </Text>
          </Pressable>
        ))}
        <TextInput style={styles.input}
          placeholder="Image URL (optional)"
          value={imageUrl}
          onChangeText={setImageUrl}/>

        <Pressable style={styles.availabilityButton}
          onPress={() => setAvailable(!available)}>
          <Text style={styles.availabilityText}>
            Availability: {available ? "Available" : "Unavailable"} (tap to change)
          </Text>
        </Pressable>

        <Pressable style={styles.button} onPress={saveFoodItem}>
          <Text style={styles.buttonText}>
            {foodId ? "Update Food Item" : "Add Food Item"}
          </Text>
        </Pressable>

        {foodId !== null && (
          <Pressable style={styles.cancelButton} onPress={clearFoodForm}>
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </Pressable>
        )}
        {foodItems.map((item) => (
          <View style={styles.listItem} key={item.id}>
            <View style={styles.foodInformation}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemDescription}>
                R {Number(item.price).toFixed(2)}
              </Text>
              <Text style={styles.itemDescription}>
                {item.category_name}
              </Text>
              <Text style={styles.itemDescription}>
                {item.available ? "Available" : "Unavailable"}
              </Text>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={() => editFoodItem(item)}>
                <Text style={styles.editText}>Edit</Text>
              </Pressable>

              <Pressable onPress={() => removeFoodItem(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5"
  },
  header: {
    backgroundColor: "#0B132B",
    padding: 25,
    paddingTop: 50
  },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "bold"
  },
  subtitle: {
    color: "#C5C9D6",
    marginTop: 5
  },
  backButton: {
    marginTop: 18,
    alignSelf: "flex-start"
  },
  backText: {
    color: "#A78BFA",
    fontWeight: "bold"
  },
  content: {
    padding: 20
  },
  heading: {
    color: "#0B132B",
    fontSize: 21,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 15
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    padding: 13,
    marginBottom: 12
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  cancelButton: {
    padding: 12,
    alignItems: "center"
  },
  cancelText: {
    color: "#7652C8"
  },
  message: {
    color: "#7652C8",
    marginBottom: 12
  },
  listItem: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  itemName: {
    color: "#0B132B",
    fontWeight: "bold",
    fontSize: 16
  },
  itemDescription: {
    color: "#666666",
    marginTop: 4
  },
  foodInformation: {
    flex: 1
  },
  actions: {
    flexDirection: "row",
    gap: 15
  },
  editText: {
    color: "#7652C8",
    fontWeight: "bold"
  },
  deleteText: {
    color: "#D33A3A",
    fontWeight: "bold"
  },
  label: {
    color: "#333333",
    marginBottom: 8
  },
  categoryOption: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  selectedCategory: {
    backgroundColor: "#7652C8"
  },
  categoryOptionText: {
    color: "#333333"
  },
  selectedCategoryText: {
    color: "#FFFFFF"
  },
  availabilityButton: {
    padding: 12,
    marginBottom: 12,
    backgroundColor: "#E8E2F5",
    borderRadius: 8
  },
  availabilityText: {
    color: "#49317C"
  }
});