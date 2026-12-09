import { useState } from "react";
import {View,Text,TextInput,Pressable,StyleSheet,Alert} from "react-native";
import { router } from "expo-router";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../Redux/store";
import { setUser, setToken } from "../features/authSlice";
import type { User } from "../types/authTypes";

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter your email and password");
      return;
    }
    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Login Failed", data.message);
        return;
      }
      dispatch(setUser(data.user as User));
      dispatch(setToken(data.token));
      router.replace("/home");
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server");
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.description}>
          Login to your Food Hub account.
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"/>

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry/>

        <Pressable style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Login</Text>
        </Pressable>

        <Pressable onPress={() => router.push("/register")}>
          <Text style={styles.link}>
            Don't have an account? Register
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B132B",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  content: {
    width: "100%",
    maxWidth: 450
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10
  },
  description: {
    color: "#C5C9D6",
    textAlign: "center",
    marginBottom: 30
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 8,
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
  link: {
    color: "#A78BFA",
    textAlign: "center",
    marginTop: 20
  }
});