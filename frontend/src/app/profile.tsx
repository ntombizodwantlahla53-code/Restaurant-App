import { useEffect, useState } from "react";
import {View,Text,TextInput,Pressable,ScrollView,StyleSheet,Alert} from "react-native";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../Redux/store";
import { setUser } from "../features/authSlice";

const API_URL = "http://localhost:3000/api/auth";
export default function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, token } = useSelector((state: RootState) => state.auth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await response.json();

        if (!response.ok) {
          Alert.alert("Error", data.message || "Could not load profile");
          return;
        }
        dispatch(setUser(data.user));
        setName(data.user.name || "");
        setEmail(data.user.email || "");
        setContactNumber(data.user.contact_number || "");
        setAddress(data.user.address || "");
      } catch (error) {
        Alert.alert("Error", "Could not connect to the server");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [token, dispatch]);

  const updateProfile = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert("Error", "Name and email are required");
      return;
    }
    if (!token) {
      router.replace("/login");
      return;
    }
    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          contact_number: contactNumber,
          address
        })
      });

      const data = await response.json();
      if (!response.ok) {
        Alert.alert( "Update Failed", data.message || "Could not update profile" );
        return;
      }
      dispatch(setUser(data.user));

      Alert.alert("Success", "Profile updated successfully");
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server");
    } finally {
      setSaving(false);
    }
  };
  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Please login to view your profile.</Text>
      </View>
    );
  }
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Loading profile...</Text>
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.description}>
          View and update your account details.
        </Text>

        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}/>

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"/>

        <Text style={styles.label}>Contact Number</Text>
        <TextInput style={styles.input}
          placeholder="Contact Number"
          value={contactNumber}
          onChangeText={setContactNumber}
          keyboardType="phone-pad"/>

        <Text style={styles.label}>Address</Text>
        <TextInput style={styles.input}
          placeholder="Address"
          value={address}
          onChangeText={setAddress}
          multiline/>

        <Pressable
          style={styles.button}
          onPress={updateProfile}
          disabled={saving}>
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Update Profile"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/home")}>
          <Text style={styles.backText}>Back to Home</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  content: {
    width: "100%",
    maxWidth: 450
  },
  title: {
    color: "#0B132B",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center"
  },
  description: {
    color: "#666666",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25
  },
  label: {
    color: "#0B132B",
    fontWeight: "bold",
    marginBottom: 7
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    padding: 14,
    marginBottom: 15,
    fontSize: 16
  },
  button: {
    backgroundColor: "#7652C8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold"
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
    color: "#0B132B",
    fontSize: 16
  }
});