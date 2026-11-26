import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text } from "react-native-paper";

export default function Login() {
  const handleGoogleSignIn = () => {
    Alert.alert(
      "Google sign-in is not configured",
      "Google sign-in is proposed for this app. It will be available when the OAuth client and server authentication flow are configured.",
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <View className="flex-1 justify-between px-7 pb-6 pt-5">
        <View className="flex-row items-center gap-3">
          <View className="h-3 w-3 rounded-full bg-[#4f86c6]" />
          <Text
            variant="titleSmall"
            style={{ color: "#294664", letterSpacing: 2, fontWeight: "800" }}
          >
            SMART GRID SOCKET
          </Text>
        </View>

        <View className="w-full max-w-md self-center pb-4">
          <View className="mb-8 h-24 w-24 items-center justify-center rounded-[30px] bg-[#dceaf2]">
            <View className="h-14 w-12 items-center justify-center rounded-2xl border-[3px] border-[#155d80] bg-white">
              <View className="flex-row gap-2">
                <View className="h-2 w-1 rounded-full bg-[#155d80]" />
                <View className="h-2 w-1 rounded-full bg-[#155d80]" />
              </View>
              <View className="mt-1 h-1 w-2 rounded-full bg-[#4a9ac2]" />
            </View>
          </View>

          <Text
            variant="labelSmall"
            style={{ color: "#6686a7", letterSpacing: 2, fontWeight: "700" }}
          >
            OPERATOR ACCESS
          </Text>
          <Text
            variant="displaySmall"
            style={{ color: "#243e5a", fontWeight: "700", marginTop: 12 }}
          >
            Welcome back.
          </Text>
          <Text
            variant="bodyLarge"
            style={{
              color: "#718398",
              lineHeight: 25,
              marginTop: 12,
              marginBottom: 32,
              maxWidth: 320,
            }}
          >
            Sign in to monitor your equipment and manage your smart sockets.
          </Text>

          <Button
            mode="contained"
            onPress={handleGoogleSignIn}
            accessibilityLabel="Continue with Google"
            icon={() => (
              <Text
                variant="titleMedium"
                style={{ color: "#ffffff", fontWeight: "700" }}
              >
                G
              </Text>
            )}
            textColor="#ffffff"
            buttonColor="#12628b"
            style={{ borderRadius: 12, paddingVertical: 5 }}
            labelStyle={{ fontSize: 15, fontWeight: "600" }}
            contentStyle={{ minHeight: 42 }}
          >
            Continue with Google
          </Button>

          <View className="mt-5 flex-row items-center justify-center gap-2">
            <Text variant="labelSmall" style={{ color: "#8a9eb5" }}>
              *
            </Text>
            <Text variant="bodySmall" style={{ color: "#7d8da2" }}>
              Google sign-in (proposed)
            </Text>
          </View>
        </View>

        <View className="items-center gap-1">
          <Text variant="bodySmall" style={{ color: "#91a0b1" }}>
            By continuing, you agree to our
          </Text>
          <Text variant="labelMedium" style={{ color: "#5a7594" }}>
            Terms of Service | Privacy Policy
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
