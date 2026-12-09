import { useEffect, useState } from "react";
import {View,Text,ScrollView,Image,Pressable,StyleSheet} from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../Redux/store";
import { fetchHomeData } from "../features/foodSlice";

export default function Home() {
  const dispatch = useDispatch<AppDispatch>();
  const { categories, foodItems, loading, error } = useSelector((state: RootState) => state.food);
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchHomeData());
  }, [dispatch]);
  const filteredFoodItems = selectedCategory === null
    ? foodItems
    : foodItems.filter((item) => item.category_id === selectedCategory
      );
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Food Hub</Text>
        <Text style={styles.subtitle}>Discover delicious food</Text>
        {user && (
          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}>
            <Text style={styles.profileButtonText}>My Profile</Text>
          </Pressable>
        )}

        {user?.role === "admin" && (
          <Pressable
            style={styles.adminButton}
            onPress={() => router.push("/admin-menu")}>
            <Text style={styles.adminButtonText}>Manage Menu</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>Food Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Pressable
            style={[
              styles.categoryButton,
              selectedCategory === null && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(null)}>
            <Text style={[
              styles.categoryText,
              selectedCategory === null && styles.selectedCategoryText
            ]}>
              All
            </Text>
          </Pressable>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory === category.id && styles.selectedCategory
              ]}
              onPress={() => setSelectedCategory(category.id)}>
              <Text style={[
                styles.categoryText,
                selectedCategory === category.id &&
                  styles.selectedCategoryText
              ]}>
                {category.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.heading}>Our Menu</Text>

        {loading && (
          <Text style={styles.message}>Loading food items...</Text>
        )}

        {error && <Text style={styles.error}>{error}</Text>}
        {!loading && !error && filteredFoodItems.length === 0 && (
          <Text style={styles.message}>No food items available.</Text>
        )}
        {filteredFoodItems.map((item) => (
          <View key={item.id} style={styles.foodCard}>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }}
                style={styles.foodImage}/>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}

            <View style={styles.foodDetails}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.description}>
                {item.description || "No description available"}
              </Text>

              <Text style={styles.categoryName}>
                {item.category_name}
              </Text>

              <Text style={styles.price}>
                R {Number(item.price).toFixed(2)}
              </Text>
              <Pressable style={styles.viewButton}
              onPress={() =>
                router.push({
                    pathname: "/food-Item",
                    params: { id: String(item.id) }})}>
                    <Text style={styles.viewButtonText}>View Item</Text>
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
    padding: 30,
    paddingTop: 50
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold"
  },
  subtitle: {
    color: "#C5C9D6",
    marginTop: 5,
    fontSize: 15
  },
  profileButton: {
    backgroundColor: "#7652C8",
    padding: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 18
  },
  profileButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  adminButton: {
    backgroundColor: "#7652C8",
    padding: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 18
  },
  adminButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  content: {
    padding: 20
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B132B",
    marginTop: 15,
    marginBottom: 15
  },
  categoryButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 15
  },
  selectedCategory: {
    backgroundColor: "#7652C8"
  },
  categoryText: {
    color: "#333333",
    fontWeight: "500"
  },
  selectedCategoryText: {
    color: "#FFFFFF"
  },
  foodCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 15,
    overflow: "hidden"
  },
  foodImage: {
    width: "100%",
    height: 180
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center"
  },
  placeholderText: {
    color: "#666666"
  },
  foodDetails: {
    padding: 15
  },
  foodName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0B132B"
  },
  description: {
    color: "#666666",
    marginTop: 5
  },
  categoryName: {
    color: "#7652C8",
    marginTop: 8
  },
  price: {
    color: "#0B132B",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 8
  },
  message: {
    color: "#666666",
    marginVertical: 15
  },
  error: {
    color: "red",
    marginVertical: 15
  },
  viewButton: {
  backgroundColor: "#7652C8",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
  marginTop: 12
},
viewButtonText: {
  color: "#FFFFFF",
  fontWeight: "bold"
}
});