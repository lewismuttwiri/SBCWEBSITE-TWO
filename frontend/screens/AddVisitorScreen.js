import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  Image,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
const BASE_URL = "http://192.168.40.127:8000/api/";
const DEPARTMENTS = [
  "Administration",
  "Human Resources",
  "Procurement",
  "Production",
  "Engineering",
  "Sales",
  "Marketing",
  "Finance",
  "ICT",
  "Stores",
  "Quality",
  "Other",
];
export default function AddVisitorScreen({ route }) {
  const { user_id } = route?.params || {};
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [purpose, setPurpose] = useState("");
  const [department, setDepartment] = useState("");
  const [visitorType, setVisitorType] = useState("guest");
  const [tools, setTools] = useState("");
  const [hasVehicle, setHasVehicle] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [plateImage, setPlateImage] = useState(null);
  const [companyName, setCompanyName]         = useState("");
  const [deliveryNoteNumber, setDeliveryNoteNumber] = useState("");
  const [invoiceNumber, setInvoiceNumber]       = useState("");
  const [lpoNumber, setLpoNumber]               = useState("");
  const [supplierNotes, setSupplierNotes]       = useState("");
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();

  const openCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert("Permission required", "Camera permission is needed.");
        return;
      }
    }
    setCameraOpen(true);
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: false,
      });
      console.log("PHOTO TAKEN:", photo.uri);
      setPlateImage({ uri: photo.uri });
      setCameraOpen(false);
    } catch (err) {
      console.log("CAMERA ERROR:", err);
      Alert.alert("Camera Error", err.message);
    }
  };

  const submitVisitor = async () => {
    console.log("SUBMIT PRESSED");
    if (!name || !phoneNumber || !idNumber || !purpose || !department) {
      Alert.alert("Validation Error", "Please fill in all required fields.");
      return;
    }

    if (hasVehicle && !plateImage) {
      Alert.alert("Validation Error", "Please capture the car plate image.");
      return;
    }

    if (visitorType === "supplier" && !companyName.trim()) {
      Alert.alert("Validation Error", "Please enter the Company name.");
      return;
    }
    setLoading(true);

    try {
      const formData = new FormData();

      // Core fields
      formData.append("full_name", name);
      formData.append("phone_number", phoneNumber);
      formData.append("id_number", idNumber);
      formData.append("purpose_of_visit", purpose);
      formData.append("department", department);
      formData.append("visitor_type", visitorType);
      formData.append("has_car", hasVehicle ? "true" : "false");

      // Guard ID
      if (user_id) {
        formData.append("guard_id", user_id);
      } else {
        console.warn("AddVisitorScreen: user_id missing from route.params.");
      }
      if (visitorType === "contractor") {
        formData.append("tools_carried", tools || "");
      }
      if (visitorType === "supplier") {
        formData.append("company_name",        companyName.trim());
        formData.append("delivery_note_number", deliveryNoteNumber.trim());
        formData.append("invoice_number",       invoiceNumber.trim());
        formData.append("lpo_number",           lpoNumber.trim());
        formData.append("supplier_notes",       supplierNotes.trim());
      }
      if (plateImage && hasVehicle) {
        const uri = plateImage.uri;
        const imageResponse = await fetch(uri);
        const blob = await imageResponse.blob();
        const filename = "plate_" + Date.now() + ".jpg";
        const file = new File([blob], filename, { type: "image/jpeg" });
        formData.append("car_plate_image", file);
      }

      console.log("SENDING TO:", BASE_URL + "visitors/");

      const response = await fetch(`${BASE_URL}visitors/`, {
        method: "POST",
        body: formData,
      });

      console.log("RESPONSE STATUS:", response.status);
      const json = await response.json();
      console.log("RESPONSE JSON:", json);

      if (json.success) {
        Alert.alert("Success", "Visitor saved successfully!");
        setName("");
        setPhoneNumber("");
        setIdNumber("");
        setPurpose("");
        setDepartment("");
        setVisitorType("guest");
        setTools("");
        setHasVehicle(false);
        setPlateImage(null);
        setCompanyName("");
        setDeliveryNoteNumber("");
        setInvoiceNumber("");
        setLpoNumber("");
        setSupplierNotes("");
      } else {
        Alert.alert("Error", JSON.stringify(json.errors));
      }
    } catch (error) {
      console.log("SUBMIT ERROR:", error.message);
      Alert.alert(
        "Network Error",
        "Cannot reach server. Check your IP and WiFi.\n\n" + error.message
      );
    } finally {
      setLoading(false);
    }
  };
  if (cameraOpen) {
    return (
      <CameraView style={{ flex: 1 }} ref={cameraRef}>
        <View style={styles.cameraButtons}>
          <TouchableOpacity style={styles.captureBtn} onPress={takePhoto}>
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 16 }}>
              CAPTURE PLATE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setCameraOpen(false)}
          >
            <Text style={{ color: "white" }}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    );
  }
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Visitor</Text>

      {/* Core fields (unchanged) */}
      <TextInput
        placeholder="Visitor Full Name *"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        placeholder="Phone Number *"
        style={styles.input}
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
      />
      <TextInput
        placeholder="ID Number *"
        style={styles.input}
        value={idNumber}
        onChangeText={setIdNumber}
        keyboardType="numeric"
      />
      <TextInput
        placeholder="Purpose of Visit *"
        style={styles.input}
        value={purpose}
        onChangeText={setPurpose}
      />

      {/* Department selector (unchanged) */}
      <Text style={styles.label}>Department *</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.deptScroll}
      >
        {DEPARTMENTS.map((dept) => (
          <TouchableOpacity
            key={dept}
            style={[styles.deptBtn, department === dept && styles.deptBtnActive]}
            onPress={() => setDepartment(dept)}
          >
            <Text
              style={[
                styles.deptBtnText,
                department === dept && styles.deptBtnTextActive,
              ]}
            >
              {dept}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {department ? (
        <Text style={styles.deptSelected}>Selected: {department}</Text>
      ) : null}
      <Text style={styles.label}>Visitor Type *</Text>
      <View style={styles.typeRow}>
        {[
          { value: "guest",      label: "Guest" },
          { value: "contractor", label: "Contractor" },
          { value: "supplier",   label: "Supplier" },
        ].map((t) => (
          <TouchableOpacity
            key={t.value}
            style={[
              styles.typeBtn,
              visitorType === t.value && styles.typeBtnActive,
            ]}
            onPress={() => setVisitorType(t.value)}
          >
            <Text
              style={[
                styles.typeBtnText,
                visitorType === t.value && styles.typeBtnTextActive,
              ]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {visitorType === "contractor" && (
        <TextInput
          placeholder="Tools Carried"
          style={styles.input}
          value={tools}
          onChangeText={setTools}
        />
      )}
      {visitorType === "supplier" && (
        <View style={styles.supplierSection}>
          <Text style={styles.sectionHeading}>Delivery Details</Text>

          <TextInput
            placeholder="Company Name *"
            style={styles.input}
            value={companyName}
            onChangeText={setCompanyName}
          />
          <TextInput
            placeholder="Delivery Note Number"
            style={styles.input}
            value={deliveryNoteNumber}
            onChangeText={setDeliveryNoteNumber}
          />
          <TextInput
            placeholder="Invoice / Receipt Number"
            style={styles.input}
            value={invoiceNumber}
            onChangeText={setInvoiceNumber}
          />

          <TextInput
            placeholder="LPO Number"
            style={styles.input}
            value={lpoNumber}
            onChangeText={setLpoNumber}
          />

          <TextInput
            placeholder="Additional Notes "
            style={[styles.input, styles.notesInput]}
            value={supplierNotes}
            onChangeText={setSupplierNotes}
            multiline
            numberOfLines={3}
          />
        </View>
      )}

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Has Vehicle</Text>
        <Switch value={hasVehicle} onValueChange={setHasVehicle} />
      </View>

      {hasVehicle && (
        <TouchableOpacity style={styles.cameraBtn} onPress={openCamera}>
          <Text style={{ color: "white", fontWeight: "bold" }}>
            OPEN CAMERA (PLATE)
          </Text>
        </TouchableOpacity>
      )}

      {plateImage && (
        <>
          <Text style={styles.imageLabel}>Plate captured</Text>
          <Image
            source={{ uri: plateImage.uri }}
            style={styles.image}
            resizeMode="contain"
          />
          <TouchableOpacity style={styles.retakeBtn} onPress={openCamera}>
            <Text style={{ color: "white" }}>RETAKE PHOTO</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        style={[styles.saveBtn, loading && { backgroundColor: "#999" }]}
        onPress={submitVisitor}
        disabled={loading}
      >
        <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>
          {loading ? "SAVING..." : "SAVE VISITOR"}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    fontSize: 15,
  },
  notesInput: {
    height: 90,
    textAlignVertical: "top",
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
    fontWeight: "600",
  },
  deptScroll: {
    marginBottom: 6,
  },
  deptBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: "#fff",
  },
  deptBtnActive: {
    backgroundColor: "green",
    borderColor: "green",
  },
  deptBtnText: {
    fontSize: 13,
    color: "#333",
  },
  deptBtnTextActive: {
    color: "#fff",
    fontWeight: "bold",
  },
  deptSelected: {
    fontSize: 12,
    color: "green",
    marginBottom: 10,
    fontWeight: "bold",
  },

  typeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
    marginTop: 2,
  },
  typeBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  typeBtnActive: {
    backgroundColor: "green",
    borderColor: "green",
  },
  typeBtnText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
  },
  typeBtnTextActive: {
    color: "#fff",
    fontWeight: "bold",
  },
  supplierSection: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d0e8d0",
    padding: 14,
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2a6020",
    marginBottom: 12,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
    paddingHorizontal: 4,
  },
  switchLabel: {
    fontSize: 15,
    color: "#333",
  },
  cameraBtn: {
    backgroundColor: "#333",
    padding: 15,
    marginVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  retakeBtn: {
    backgroundColor: "#888",
    padding: 10,
    marginBottom: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  saveBtn: {
    backgroundColor: "green",
    padding: 16,
    marginTop: 20,
    alignItems: "center",
    borderRadius: 8,
  },
  imageLabel: {
    fontSize: 13,
    color: "green",
    marginTop: 6,
    marginBottom: 4,
    fontWeight: "bold",
  },
  image: {
    width: "100%",
    height: 200,
    marginVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  cameraButtons: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 40,
    gap: 12,
  },
  captureBtn: {
    backgroundColor: "red",
    padding: 20,
    borderRadius: 50,
    minWidth: 200,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#555",
    padding: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: "center",
  },
});
