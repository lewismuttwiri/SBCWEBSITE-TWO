import React from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

export default function DashboardScreen({ navigation }) {
  return (
    <View style={styles.container}>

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

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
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
});
