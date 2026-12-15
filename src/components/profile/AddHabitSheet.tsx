import { brand, ink, onBrand } from "@/constants/theme";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const MAX = 40;

type Props = {
  visible: boolean;
  existing: string[];
  onClose: () => void;
  onAdd: (title: string) => void;
};

export default function AddHabitSheet({
  visible,
  existing,
  onClose,
  onAdd,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Body existing={existing} onClose={onClose} onAdd={onAdd} />
    </Modal>
  );
}

function Body({ existing, onClose, onAdd }: Omit<Props, "visible">) {
  const [title, setTitle] = useState("");
  const trimmed = title.trim();
  const duplicate = existing.some(
    (h) => h.trim().toLowerCase() === trimmed.toLowerCase(),
  );
  const canAdd = trimmed.length > 0 && !duplicate;

  const submit = () => {
    if (!canAdd) return;
    onAdd(trimmed);
    onClose();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>New habit</Text>
          <Text style={styles.sub}>Something small you can do every day.</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Read 10 pages"
            placeholderTextColor="#B4B4B9"
            maxLength={MAX}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            style={styles.input}
          />
          <View style={styles.metaRow}>
            <Text style={styles.error}>
              {duplicate ? "You already have this habit." : ""}
            </Text>
            <Text style={styles.count}>
              {title.length}/{MAX}
            </Text>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            disabled={!canAdd}
            onPress={submit}
            style={[styles.addButton, !canAdd && styles.addDisabled]}
          >
            <Text style={styles.addText}>Add habit</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(41, 43, 46, 0.55)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 34,
  },
  handle: {
    alignSelf: "center",
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#E1E1E4",
    marginBottom: 18,
  },
  title: {
    fontFamily: "ClashDisplay",
    fontSize: 26,
    fontWeight: "600",
    color: ink,
  },
  sub: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#9B9BA1",
    marginTop: 4,
    marginBottom: 18,
  },
  input: {
    fontFamily: "ClashDisplay",
    fontSize: 20,
    color: ink,
    backgroundColor: "#F1F1F3",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 18,
    paddingHorizontal: 4,
  },
  error: { fontFamily: "ClashDisplay", fontSize: 13, color: "#C0392B" },
  count: { fontFamily: "ClashDisplay", fontSize: 13, color: "#9B9BA1" },
  addButton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: brand,
    alignItems: "center",
    justifyContent: "center",
  },
  addDisabled: { opacity: 0.35 },
  addText: { fontFamily: "ClashDisplay", fontSize: 16, color: onBrand },
});
