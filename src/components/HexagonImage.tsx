import { brand } from "@/constants/theme";
import { View } from "react-native";
import Svg, { ClipPath, Defs, Polygon } from "react-native-svg";

interface HexagonImageProps {
  source: any;
  size?: number;
}

export default function HexagonImage({ source, size = 48 }: HexagonImageProps) {
  const points = [
    `${size * 0.25},0`,
    `${size * 0.75},0`,
    `${size},${size * 0.5}`,
    `${size * 0.75},${size}`,
    `${size * 0.25},${size}`,
    `0,${size * 0.5}`,
  ].join(" ");

  return (
    <View style={{ width: size, height: size, backgroundColor: brand }}>
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id="hexagon">
            <Polygon points={points} />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
}
