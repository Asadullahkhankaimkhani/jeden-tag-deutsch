import { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export const colors = {
  light: {
    bg: "#F7F7F4",
    surface: "#FFFFFF",
    text: "#17201B",
    muted: "#6B746D",
    accent: "#176B4B",
    accentSoft: "#DCEDE4",
    border: "#E4E7E2",
    danger: "#A93B32",
  },
  dark: {
    bg: "#101512",
    surface: "#19201B",
    text: "#F0F4EF",
    muted: "#A8B0A9",
    accent: "#75D2A0",
    accentSoft: "#1D3528",
    border: "#2B352E",
    danger: "#FF9F96",
  },
};
export const useTheme = () =>
  colors[useColorScheme() === "dark" ? "dark" : "light"];
export function Screen({ children }: { children: ReactNode }) {
  const t = useTheme();

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: t.bg }]}>
      {children}
    </SafeAreaView>
  );
}
export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: variant === "primary" ? t.accent : t.accentSoft,
          opacity: disabled ? 0.45 : 1,
        },
      ]}>
      <Text
        style={[
          styles.buttonText,
          {
            color:
              variant === "primary"
                ? t === colors.dark
                  ? colors.dark.bg
                  : "#fff"
                : t.accent,
          },
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}
export function Progress({ value }: { value: number }) {
  const t = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: t.border }]}>
      <View
        style={[
          styles.fill,
          { width: `${Math.min(100, value)}%`, backgroundColor: t.accent },
        ]}
      />
    </View>
  );
}
export const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 22 },
  button: {
    minHeight: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  buttonText: { fontSize: 16, fontWeight: "700" },
  track: { height: 8, borderRadius: 8, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 8 },
  card: { borderRadius: 20, padding: 20 },
  eyebrow: { fontSize: 12, fontWeight: "800", letterSpacing: 1.1 },
  h1: { fontSize: 32, fontWeight: "800", letterSpacing: -0.6 },
  h2: { fontSize: 21, fontWeight: "800" },
  body: { fontSize: 16, lineHeight: 23 },
  muted: { fontSize: 14, lineHeight: 20 },
});
