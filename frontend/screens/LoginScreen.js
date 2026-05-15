import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../services/api";

export default function LoginScreen({ navigation }) {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {

    try {

      console.log("Sending:", { username, password });

      const response = await API.post("login/", {
        username: username.trim(),
        password: password,
      });

      console.log("Backend Response:", response.data);

      // ✅ IMPORTANT CHECK (THIS WAS MISSING)
      if (response.data.success === true) {

        await AsyncStorage.setItem("guard_user_id", String(response.data.user_id));
        await AsyncStorage.setItem("guard_username", response.data.username);

        Alert.alert("Success", "Login successful");

        navigation.replace("Dashboard");

      } else {

        Alert.alert("Login Failed", response.data.message || "Invalid credentials");
      }

    } catch (error) {

      console.log("ERROR:", error.response?.data || error.message);

      Alert.alert(
        "Error",
        error.response?.data?.message || "Network error"
      );
    }
  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>SBC Visitor Gatepass</Text>

      <TextInput
        placeholder="Username"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Password"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={login}>
        <Text style={styles.buttonText}>LOGIN</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 28,
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "bold",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 15,
    padding: 12,
    borderRadius: 8,
  },

  button: {
    backgroundColor: "blue",
    padding: 15,
    borderRadius: 8,
  },

  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
});
