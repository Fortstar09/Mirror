import { brand, ink, onBrand } from "@/constants/theme";
import { blobAvatars } from "@/constants/avatars";
import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const COLUMNS = 4;
const GAP = 10;
const SHEET_PADDING = 22;

type Props = {
  visible: boolean;
  avatar: string | null;
  busy: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onGallery: () => void;
  onRemove: () => void;
};

export default function AvatarSheet({
  visible,
  avatar,
  busy,
  onClose,
  onSelect,
  onGallery,
  onRemove,
}: Props) {
  const { width } = useWindowDimensions();
  // Exact pixel size per cell, so every row lines up on any screen width.
  const cellSize = Math.floor(
    (width - SHEET_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close avatar choices"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Choose your avatar</Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close avatar choices"
              onPress={onClose}
              hitSlop={12}
            >
              <Ionicons name="close" size={24} color={ink} />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>
            Pick a blob or choose your own photo.
          </Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.grid, busy && styles.busy]}>
              {blobAvatars.map((item, index) => {
                const selected = avatar === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Choose blob avatar ${index + 1}`}
                    accessibilityState={{ selected, disabled: busy }}
                    disabled={busy}
                    onPress={() => onSelect(item.id)}
                    style={{ width: cellSize, height: cellSize }}
                  >
                    <Image
                      source={item.image}
                      style={styles.image}
                      resizeMode="cover"
                    />
                    {selected && (
                      <View pointerEvents="none" style={styles.ring} />
                    )}
                    {selected && (
                      <View style={styles.check}>
                        <Ionicons name="checkmark" size={15} color={onBrand} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Choose a photo from gallery"
                disabled={busy}
                onPress={onGallery}
                style={[styles.gallery, { width: cellSize, height: cellSize }]}
              >
                <Ionicons name="images-outline" size={28} color={ink} />
                <Text style={styles.galleryText}>Gallery</Text>
              </TouchableOpacity>
            </View>

            {avatar && (
              <TouchableOpacity
                accessibilityRole="button"
                disabled={busy}
                onPress={onRemove}
                style={styles.remove}
              >
                <Text style={styles.removeText}>Remove photo</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(41, 43, 46, 0.55)",
  },
  sheet: {
    maxHeight: "80%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: SHEET_PADDING,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: "ClashDisplay",
    fontSize: 26,
    fontWeight: "600",
    color: ink,
  },
  subtitle: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#72747A",
    marginTop: 4,
    marginBottom: 18,
  },
  // flexShrink lets the list scroll inside the sheet's maxHeight
  scroll: { flexShrink: 1 },
  scrollContent: { paddingBottom: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  busy: { opacity: 0.5 },
  image: { width: "100%", height: "100%", borderRadius: 18 },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: brand,
  },
  gallery: {
    borderRadius: 18,
    backgroundColor: "#F1F1F3",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  galleryText: { fontFamily: "ClashDisplay", fontSize: 12, color: ink },
  check: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: brand,
    alignItems: "center",
    justifyContent: "center",
  },
  remove: { alignSelf: "center", padding: 12, marginTop: 12 },
  removeText: { fontFamily: "ClashDisplay", fontSize: 15, color: "#C0392B" },
});
