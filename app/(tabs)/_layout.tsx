import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/components/ui";
const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: "home-outline",
  vocabulary: "book-outline",
  statistics: "stats-chart-outline",
  settings: "settings-outline",
};
export default function TabLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        ),
      })}>
      <Tabs.Screen name="index" options={{ title: "Today" }} />
      <Tabs.Screen name="vocabulary" options={{ title: "Words" }} />
      <Tabs.Screen name="statistics" options={{ title: "Progress" }} />
      <Tabs.Screen name="settings" options={{ title: "Settings" }} />
    </Tabs>
  );
}
