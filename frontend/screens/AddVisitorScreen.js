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
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";

const BASE_URL = "http://192.168.40.127:8000/api/";

const DEPARTMENTS = [
  "Administration","Human Resources","Procurement","Production",
  "Engineering","Sales","Marketing","Finance","ICT","Stores","Quality","Other",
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
  const [companyName, setCompanyName] = useState("");
  const [deliveryNoteNumber, setDeliveryNoteNumber] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [lpoNumber, setLpoNumber] = useState("");
  const [supplierNotes, setSupplierNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);
  const scrollRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [fieldErrors, setFieldErrors] = useState({});

  // Scrolls to the focused input by measuring its position on screen
  const handleFocus = (ref) => {
    setTimeout(() => {
      if (ref?.current && scrollRef?.current) {
        ref.current.measureLayout(
          scrollRef.current,
          (x, y) => {
            scrollRef.current.scrollTo({ y: y - 20, animated: true });
          },
          () => {}
        );
      }
    }, 300);
  };

  // Refs for each input so we can measure their position
  const nameRef           = useRef(null);
  const phoneRef          = useRef(null);
  const idRef             = useRef(null);
  const purposeRef        = useRef(null);
  const toolsRef          = useRef(null);
  const companyRef        = useRef(null);
  const deliveryRef       = useRef(null);
  const invoiceRef        = useRef(null);
  const lpoRef            = useRef(null);
  const supplierNotesRef  = useRef(null);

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
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: false });
      console.log("PHOTO TAKEN:", photo.uri);
      setPlateImage({ uri: photo.uri });
      setCameraOpen(false);
    } catch (err) {
      console.log("CAMERA ERROR:", err);
      Alert.alert("Camera Error", err.message);
    }
  };

  const resetForm = () => {
    setName(""); setPhoneNumber(""); setIdNumber(""); setPurpose("");
    setDepartment(""); setVisitorType("guest"); setTools("");
    setHasVehicle(false); setPlateImage(null); setCompanyName("");
    setDeliveryNoteNumber(""); setInvoiceNumber(""); setLpoNumber(""); setSupplierNotes("");
    setFieldErrors({});
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const submitVisitor = async () => {
    console.log("SUBMIT PRESSED");
    Keyboard.dismiss();

    const errors = {};
    if (!name.trim()) errors.name = "Visitor Full Name is required";
    if (!phoneNumber.trim()) errors.phoneNumber = "Phone Number is required";
    if (!idNumber.trim()) errors.idNumber = "ID Number is required";
    if (!purpose.trim()) errors.purpose = "Purpose of Visit is required";
    if (!department) errors.department = "Department is required";
    if (!visitorType) errors.visitorType = "Visitor Type is required";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const missingFields = Object.values(errors).join("\n• ");
      Alert.alert("Validation Error", "Please fill in the following mandatory fields:\n\n• " + missingFields);
      return;
    }

    setFieldErrors({});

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
      const parameters = {
        full_name: name,
        phone_number: phoneNumber,
        id_number: idNumber,
        purpose_of_visit: purpose,
        department: department,
        visitor_type: visitorType,
        has_car: hasVehicle ? "true" : "false",
        guard_id: user_id ? String(user_id) : "",
        tools_carried: visitorType === "contractor" ? (tools || "") : "",
        company_name: visitorType === "supplier" ? companyName.trim() : "",
        delivery_note_number: visitorType === "supplier" ? deliveryNoteNumber.trim() : "",
        invoice_number: visitorType === "supplier" ? invoiceNumber.trim() : "",
        lpo_number: visitorType === "supplier" ? lpoNumber.trim() : "",
        supplier_notes: visitorType === "supplier" ? supplierNotes.trim() : "",
      };

      let json;

      if (hasVehicle && plateImage) {
        const uploadResult = await FileSystem.uploadAsync(
          `${BASE_URL}visitors/`,
          plateImage.uri,
          {
            httpMethod: "POST",
            uploadType: 1,
            fieldName: "car_plate_image",
            mimeType: "image/jpeg",
            parameters: parameters,
          }
        );
        console.log("UPLOAD STATUS:", uploadResult.status);
        console.log("UPLOAD BODY:", uploadResult.body);
        json = JSON.parse(uploadResult.body);
      } else {
        const formData = new FormData();
        Object.entries(parameters).forEach(([key, value]) => {
          formData.append(key, value);
        });
        const response = await fetch(`${BASE_URL}visitors/`, {
          method: "POST",
          headers: { "Content-Type": "multipart/form-data" },
          body: formData,
        });
        console.log("RESPONSE STATUS:", response.status);
        json = await response.json();
        console.log("RESPONSE JSON:", json);
      }

      if (json.success) {
        Alert.alert("Success", "Visitor saved successfully!");
        resetForm();
      } else {
        Alert.alert("Error", JSON.stringify(json.errors));
      }
    } catch (error) {
      console.log("SUBMIT ERROR:", error.message);
      Alert.alert("Network Error", "Cannot reach server. Check your IP and WiFi.\n\n" + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (cameraOpen) {
    return (
      <View style={{ flex: 1 }}>
        <CameraView style={{ flex: 1 }} ref={cameraRef} />
        <View style={styles.cameraButtons}>
          <TouchableOpacity style={styles.captureBtn} onPress={takePhoto}>
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 16 }}>
              CAPTURE PLATE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => setCameraOpen(false)}>
            <Text style={{ color: "white" }}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f9f9f9" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 60}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Add Visitor</Text>

        <TextInput
          ref={nameRef}
          placeholder="Visitor Full Name *"
          style={[styles.input, fieldErrors.name && styles.inputError]}
          value={name}
          onChangeText={(text) => { setName(text); clearFieldError("name"); }}
          onFocus={() => handleFocus(nameRef)}
          returnKeyType="next"
          onSubmitEditing={() => phoneRef.current?.focus()}
        />
        {fieldErrors.name && <Text style={styles.errorText}>{fieldErrors.name}</Text>}

        <TextInput
          ref={phoneRef}
          placeholder="Phone Number *"
          style={[styles.input, fieldErrors.phoneNumber && styles.inputError]}
          value={phoneNumber}
          onChangeText={(text) => { setPhoneNumber(text); clearFieldError("phoneNumber"); }}
          keyboardType="phone-pad"
          onFocus={() => handleFocus(phoneRef)}
          returnKeyType="next"
          onSubmitEditing={() => idRef.current?.focus()}
        />
        {fieldErrors.phoneNumber && <Text style={styles.errorText}>{fieldErrors.phoneNumber}</Text>}

        <TextInput
          ref={idRef}
          placeholder="ID Number *"
          style={[styles.input, fieldErrors.idNumber && styles.inputError]}
          value={idNumber}
          onChangeText={(text) => { setIdNumber(text); clearFieldError("idNumber"); }}
          keyboardType="numeric"
          onFocus={() => handleFocus(idRef)}
          returnKeyType="next"
          onSubmitEditing={() => purposeRef.current?.focus()}
        />
        {fieldErrors.idNumber && <Text style={styles.errorText}>{fieldErrors.idNumber}</Text>}

        <TextInput
          ref={purposeRef}
          placeholder="Purpose of Visit *"
          style={[styles.input, fieldErrors.purpose && styles.inputError]}
          value={purpose}
          onChangeText={(text) => { setPurpose(text); clearFieldError("purpose"); }}
          onFocus={() => handleFocus(purposeRef)}
          returnKeyType="done"
        />
        {fieldErrors.purpose && <Text style={styles.errorText}>{fieldErrors.purpose}</Text>}

        <Text style={[styles.label, fieldErrors.department && styles.labelError]}>Department *</Text>
        {fieldErrors.department && <Text style={styles.errorText}>{fieldErrors.department}</Text>}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.deptScroll, fieldErrors.department && styles.deptScrollError]}
          keyboardShouldPersistTaps="handled"
        >
          {DEPARTMENTS.map((dept) => (
            <TouchableOpacity
              key={dept}
              style={[
                styles.deptBtn,
                department === dept && styles.deptBtnActive,
                fieldErrors.department && styles.deptBtnError,
              ]}
              onPress={() => { setDepartment(dept); clearFieldError("department"); }}
            >
              <Text style={[styles.deptBtnText, department === dept && styles.deptBtnTextActive]}>
                {dept}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {department ? (
          <Text style={styles.deptSelected}>Selected: {department}</Text>
        ) : null}

        <Text style={[styles.label, fieldErrors.visitorType && styles.labelError]}>Visitor Type *</Text>
        {fieldErrors.visitorType && <Text style={styles.errorText}>{fieldErrors.visitorType}</Text>}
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
                fieldErrors.visitorType && styles.typeBtnError,
              ]}
              onPress={() => { setVisitorType(t.value); clearFieldError("visitorType"); }}
            >
              <Text style={[styles.typeBtnText, visitorType === t.value && styles.typeBtnTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {visitorType === "contractor" && (
          <TextInput
            ref={toolsRef}
            placeholder="Tools Carried"
            style={styles.input}
            value={tools}
            onChangeText={setTools}
            onFocus={() => handleFocus(toolsRef)}
          />
        )}

        {visitorType === "supplier" && (
          <View style={styles.supplierSection}>
            <Text style={styles.sectionHeading}>Delivery Details</Text>
            <TextInput
              ref={companyRef}
              placeholder="Company Name *"
              style={styles.input}
              value={companyName}
              onChangeText={setCompanyName}
              onFocus={() => handleFocus(companyRef)}
              returnKeyType="next"
              onSubmitEditing={() => deliveryRef.current?.focus()}
            />
            <TextInput
              ref={deliveryRef}
              placeholder="Delivery Note Number"
              style={styles.input}
              value={deliveryNoteNumber}
              onChangeText={setDeliveryNoteNumber}
              onFocus={() => handleFocus(deliveryRef)}
              returnKeyType="next"
              onSubmitEditing={() => invoiceRef.current?.focus()}
            />
            <TextInput
              ref={invoiceRef}
              placeholder="Invoice / Receipt Number"
              style={styles.input}
              value={invoiceNumber}
              onChangeText={setInvoiceNumber}
              onFocus={() => handleFocus(invoiceRef)}
              returnKeyType="next"
              onSubmitEditing={() => lpoRef.current?.focus()}
            />
            <TextInput
              ref={lpoRef}
              placeholder="LPO Number"
              style={styles.input}
              value={lpoNumber}
              onChangeText={setLpoNumber}
              onFocus={() => handleFocus(lpoRef)}
              returnKeyType="next"
              onSubmitEditing={() => supplierNotesRef.current?.focus()}
            />
            <TextInput
              ref={supplierNotesRef}
              placeholder="Additional Notes"
              style={[styles.input, styles.notesInput]}
              value={supplierNotes}
              onChangeText={setSupplierNotes}
              multiline
              numberOfLines={3}
              onFocus={() => handleFocus(supplierNotesRef)}
            />
          </View>
        )}

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Has Vehicle ?</Text>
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
            {loading ? "SAVING..." : "SAVE THE VISITOR"}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 50 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#ede4e4",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#000000",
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
  inputError: {
    borderColor: "red",
    borderWidth: 2,
    backgroundColor: "#fff0f0",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -8,
    marginBottom: 10,
    marginLeft: 4,
  },
  labelError: {
    color: "red",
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
  deptScrollError: {
    borderWidth: 1,
    borderColor: "red",
    borderRadius: 8,
    padding: 4,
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
    backgroundColor: "#004B87",
    borderColor: "green",
  },
  deptBtnError: {
    borderColor: "red",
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
    backgroundColor: "#004B87",
    borderColor: "#004B87",
  },
  typeBtnError: {
    borderColor: "red",
    borderWidth: 2,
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
    color: "#004B87",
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
    fontSize: 18,
    color: "#f10d0d",
    fontWeight: "700",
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
    backgroundColor: "#004B87",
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
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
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
