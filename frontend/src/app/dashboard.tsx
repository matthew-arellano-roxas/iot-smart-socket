import { Link } from "expo-router";
import { Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView>
      {/* Simple text link */}
      <Link href="/">Go to Settings</Link>

      {/* Wrapping a custom button using 'asChild' */}
      <Link href="/" asChild>
        <Pressable>
          <Text>View User 42</Text>
        </Pressable>
      </Link>
    </SafeAreaView>
  );
}
