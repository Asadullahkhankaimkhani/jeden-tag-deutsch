import { useEffect } from "react";
import { Text, View, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { Screen, Button, Progress, styles, useTheme } from "@/components/ui";
import { useLearningStore } from "@/store/learning";
export default function Home() {
  const t = useTheme(),
    { ready, dashboard, streak, goal, refresh } = useLearningStore();
  useEffect(() => {
    if (ready) refresh();
  }, [ready]);
  if (!ready) return <Screen />;
  const newDone = goal - dashboard.todayNew;
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={s.wrap}
        showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: t.accent }]}>
          JEDEN TAG DEUTSCH
        </Text>
        <Text style={[styles.h1, { color: t.text, marginTop: 8 }]}>
          Guten Morgen 🇩🇪
        </Text>
        <View style={[s.streak, { backgroundColor: t.accentSoft }]}>
          <Text style={s.fire}>🔥</Text>
          <View>
            <Text style={[styles.h2, { color: t.text }]}>
              {streak} day streak
            </Text>
            <Text style={[styles.muted, { color: t.muted }]}>
              Consistency builds confidence.
            </Text>
          </View>
        </View>
        <View
          style={[
            s.today,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}>
          <Text style={[styles.eyebrow, { color: t.muted }]}>TODAY</Text>
          <View style={s.metric}>
            <Text style={[styles.h2, { color: t.text }]}>
              {newDone} / {goal} new words
            </Text>
            <Text style={[styles.body, { color: t.accent }]}>
              {dashboard.due} reviews due
            </Text>
          </View>
          <Progress value={goal ? (newDone / goal) * 100 : 0} />
          <Text style={[styles.muted, { color: t.muted, marginTop: 14 }]}>
            Current level{" "}
            <Text style={{ fontWeight: "800", color: t.text }}>A1.1</Text>
          </Text>
        </View>
        <Button
          title="Start today’s session"
          onPress={() => router.push("/session")}
        />
        <View style={s.bottom}>
          <Text style={[styles.muted, { color: t.muted }]}>WORDS LEARNED</Text>
          <Text style={[s.total, { color: t.text }]}>{dashboard.learned}</Text>
          <Text style={[styles.muted, { color: t.muted }]}>
            A little German, every day.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  wrap: { paddingTop: 32, paddingBottom: 35, gap: 20 },
  streak: {
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fire: { fontSize: 28 },
  today: { borderWidth: 1, borderRadius: 20, padding: 20, gap: 16 },
  metric: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  bottom: { paddingTop: 12 },
  total: { fontSize: 42, fontWeight: "800", marginVertical: 3 },
});
