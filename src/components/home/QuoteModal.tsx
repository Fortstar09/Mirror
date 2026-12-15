import { getQuoteForDate } from "@/constants/quotes";
import { ink } from "@/constants/theme";
import { useMemo } from "react";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function QuoteModal({ visible, onClose }: Props) {
  // Recomputed each time the modal opens, so it's always today's quote.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quote = useMemo(() => getQuoteForDate(new Date()), [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Tapping the dimmed area closes the modal */}
      <Pressable style={styles.overlay} onPress={onClose}>
        {/* Inner Pressable stops taps on the card from closing it */}
        <Pressable style={styles.card} onPress={() => {}}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close quote"
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={12}
          >
            {/* Change this path to wherever your cancel icon lives */}
            <Image
              source={require("@/assets/icons/cancel.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>

          <Image
            source={require("@/assets/icons/comma.png")}
            style={styles.quoteMark}
          />
          <Text style={styles.quoteText}>{`\u201C${quote.text}\u201D`}</Text>
          <Text style={styles.author}>{`\u2013 ${quote.author}`}</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(41, 43, 46, 0.55)",
    paddingHorizontal: 18,
    paddingTop: 150,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 26,
  },
  closeButton: { alignSelf: "flex-end" },
  closeIcon: { width: 24, height: 24, resizeMode: "contain" },
  quoteMark: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    tintColor: "#C9C9CE",
    marginTop: 14,
    marginBottom: 12,
  },
  quoteText: {
    fontFamily: "ClashDisplay",
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "500",
    color: ink,
  },
  author: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#72747A",
    textAlign: "right",
    marginTop: 14,
  },
});
