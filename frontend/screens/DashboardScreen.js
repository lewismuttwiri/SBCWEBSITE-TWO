import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DashboardScreen({ navigation }) {
  const [guardUsername, setGuardUsername] = useState("");

  useEffect(() => {
    const loadGuardInfo = async () => {
      const username = await AsyncStorage.getItem("guard_username");
      if (username) {
        setGuardUsername(username);
      }
    };
    loadGuardInfo();
  }, []);

  const signOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("guard_user_id");
          await AsyncStorage.removeItem("guard_username");
          navigation.replace("Login");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Logged in as: <Text style={styles.username}>{guardUsername}</Text>
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("AddVisitor")}
      >
        <Text style={styles.text}>Add Visitor</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Visitors")}
      >
        <Text style={styles.text}>View Visitors</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  header: {
    marginBottom: 30,
    padding: 15,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
  },

  welcomeText: {
    fontSize: 16,
    textAlign: "center",
    color: "#333",
  },

  username: {
    fontWeight: "bold",
    color: "#007AFF",
  },

  button: {
    backgroundColor: "green",
    padding: 20,
    marginBottom: 20,
    borderRadius: 10,
  },

  text: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },

  signOutButton: {
    backgroundColor: "#ff3b30",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  signOutText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
});
