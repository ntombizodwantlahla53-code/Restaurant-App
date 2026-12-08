import { useState } from "react";
import {View,Text,TextInput,Pressable,StyleSheet,ScrollView,Alert} from "react-native";
import { router } from "expo-router";

export default function Register() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contact_number, setContactNumber] = useState("");
  const [address, setAddress] = useState("");

  const register = async () => {
    if (!name || !surname || !email || !password) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({name,surname,email,password,contact_number,address
          })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Registration Failed", data.message);
        return;
      }
      Alert.alert("Success", "Account created successfully");
      router.replace("/login");
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server");
    }
  };
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.description}>
          Register to start ordering your favourite meals.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}/>
        <TextInput
          style={styles.input}
          placeholder="Surname"
          value={surname}
          onChangeText={setSurname}/>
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
        <TextInput
          style={styles.input}
          placeholder="Contact Number"
          value={contact_number}
          onChangeText={setContactNumber}
          keyboardType="phone-pad"/>
        <TextInput
          style={styles.input}
          placeholder="Address"
          value={address}
          onChangeText={setAddress}/>

        <Pressable style={styles.button} onPress={register}>
          <Text style={styles.buttonText}>Register</Text>
        </Pressable>

        <Pressable onPress={() => router.push("/login")}>
          <Text style={styles.link}>
            Already have an account? Login
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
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
    marginBottom: 25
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