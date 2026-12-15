import { memo, useMemo, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

export const ITEM_HEIGHT = 56;
export const WHEEL_HEIGHT = ITEM_HEIGHT * 5; // 5 visible rows, selected one in the middle
const PAD = ITEM_HEIGHT * 2;
const CYCLES = 40; // loop wheels repeat their values this many times

type Props = {
  labels: string[];
  initialIndex: number;
  onChange: (index: number) => void;
  /** Infinite scrolling (hours, minutes). AM/PM stays finite. */
  loop?: boolean;
  width?: number;
};

type ItemProps = {
  index: number;
  label: string;
  scrollY: Animated.Value;
  onSelect: (index: number) => void;
};

const WheelItem = memo(function WheelItem({
  index,
  label,
  scrollY,
  onSelect,
}: ItemProps) {
  const c = index * ITEM_HEIGHT;
  const opacity = scrollY.interpolate({
    inputRange: [
      c - 2 * ITEM_HEIGHT,
      c - ITEM_HEIGHT,
      c,
      c + ITEM_HEIGHT,
      c + 2 * ITEM_HEIGHT,
    ],
    outputRange: [0.12, 0.35, 1, 0.35, 0.12],
    extrapolate: "clamp",
  });
  const scale = scrollY.interpolate({
    inputRange: [c - ITEM_HEIGHT, c, c + ITEM_HEIGHT],
    outputRange: [0.78, 1, 0.78],
    extrapolate: "clamp",
  });

  return (
    <Pressable style={styles.item} onPress={() => onSelect(index)}>
      <Animated.Text
        style={[styles.itemText, { opacity, transform: [{ scale }] }]}
      >
        {label}
      </Animated.Text>
    </Pressable>
  );
});

export function TimeWheel({
  labels,
  initialIndex,
  onChange,
  loop = false,
  width = 88,
}: Props) {
  const n = labels.length;
  const total = loop ? n * CYCLES : n;
  const base = loop ? n * (CYCLES / 2) : 0; // start in the middle copy
  const startIndex = base + initialIndex;

  const data = useMemo(
    () => Array.from({ length: total }, (_, i) => i),
    [total],
  );
  const scrollY = useRef(new Animated.Value(startIndex * ITEM_HEIGHT)).current;
  const listRef = useRef<any>(null);
  const current = useRef(initialIndex);

  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
      }),
    [scrollY],
  );

  const select = (index: number) => {
    listRef.current?.scrollToOffset({
      offset: index * ITEM_HEIGHT,
      animated: true,
    });
    const value = index % n;
    if (value !== current.current) {
      current.current = value;
      onChange(value);
    }
  };

  const handleEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const raw = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const index = Math.max(0, Math.min(total - 1, raw));
    const value = index % n;

    if (value !== current.current) {
      current.current = value;
      onChange(value);
    }

    // Near either end of the repeated list? Jump back to the middle copy (invisible to the user).
    if (loop && (index < n * 5 || index > total - n * 5)) {
      listRef.current?.scrollToOffset({
        offset: (base + value) * ITEM_HEIGHT,
        animated: false,
      });
    }
  };

  return (
    <View style={{ height: WHEEL_HEIGHT, width }}>
      <Animated.FlatList
        ref={listRef}
        data={data}
        keyExtractor={(i: number) => String(i)}
        renderItem={({ item }: { item: number }) => (
          <WheelItem
            index={item}
            label={labels[item % n]}
            scrollY={scrollY}
            onSelect={select}
          />
        )}
        getItemLayout={(_: unknown, index: number) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        initialScrollIndex={startIndex}
        snapToInterval={ITEM_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: PAD }}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={handleEnd}
        nestedScrollEnabled
        initialNumToRender={12}
        windowSize={9}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    fontFamily: "ClashDisplay",
    fontSize: 32,
    color: "#292B2E",
  },
});
