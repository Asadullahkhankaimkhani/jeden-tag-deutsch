import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { initializeDatabase } from "@/database/repository";
import { useLearningStore } from "@/store/learning";

export default function RootLayout() {
  const hydrate = useLearningStore((s) => s.hydrate);
  useEffect(() => {
    initializeDatabase()
      .then(() => hydrate())
      .catch((error) => {
        console.error("Database initialization failed:", error);
      });
  }, [hydrate]);
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session" options={{ presentation: "card" }} />
      </Stack>
    </>
  );
}
