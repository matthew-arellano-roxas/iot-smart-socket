import "../../global.css";
import { Stack } from "expo-router";
import { MD3LightTheme, PaperProvider } from "react-native-paper";

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#12628b",
    secondary: "#4a9ac2",
    background: "#edf3f7",
    surface: "#ffffff",
    onSurface: "#22384a",
  },
};

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(main)" />
        <Stack.Screen name="login" />
      </Stack>
    </PaperProvider>
  );
}
