import AsyncStorage from "@react-native-async-storage/async-storage";

export async function getGuardId() {
  return await AsyncStorage.getItem("guard_user_id");
}

export async function getGuardUsername() {
  return await AsyncStorage.getItem("guard_username");
}

export async function clearGuardSession() {
  await AsyncStorage.removeItem("guard_user_id");
  await AsyncStorage.removeItem("guard_username");
}
