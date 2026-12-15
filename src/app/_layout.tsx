import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts([
    {
      fontFamily: "ClashDisplay",
      fontDefinitions: [
        {
          path: require("../../assets/fonts/ClashDisplay-Extralight.otf"),
          weight: 200,
        },
        {
          path: require("../../assets/fonts/ClashDisplay-Light.otf"),
          weight: 300,
        },
        {
          path: require("../../assets/fonts/ClashDisplay-Regular.otf"),
          weight: 400,
        },
        {
          path: require("../../assets/fonts/ClashDisplay-Medium.otf"),
          weight: 500,
        },
        {
          path: require("../../assets/fonts/ClashDisplay-Semibold.otf"),
          weight: 600,
        },
        {
          path: require("../../assets/fonts/ClashDisplay-Bold.otf"),
          weight: 700,
        },
      ],
    },
    {
      fontFamily: "SneakyChunk",
      fontDefinitions: [
        {
          path: require("../../assets/fonts/sneakychunk-regular.otf"),
          weight: 400,
        },
      ],
    },
  ]);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <>
      <StatusBar
        // translucent
        // backgroundColor="transparent"
        barStyle="dark-content"
      />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
