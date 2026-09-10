import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import {
  getSessionWords,
  saveReview,
  completeToday,
} from "@/database/repository";
import { VocabularyWord } from "@/data/a1-1";
import { schedule, Rating } from "@/services/spacedRepetition";
import { Screen, Button, styles, useTheme } from "@/components/ui";
import { WordCard } from "@/components/WordCard";
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?]/g, "")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
export default function Session() {
  const t = useTheme(),
    [cards, setCards] = useState<VocabularyWord[]>([]),
    [i, setI] = useState(0),
    [revealed, setRevealed] = useState(false),
    [answer, setAnswer] = useState(""),
    [checked, setChecked] = useState<boolean | null>(null);
  useEffect(() => {
    getSessionWords(10).then(setCards);
  }, []);
  const word = cards[i];
  if (!word)
    return (
      <Screen>
        <View style={s.center}>
          <Text style={[styles.h1, { color: t.text }]}>You’re caught up.</Text>
          <Text style={[styles.body, { color: t.muted, textAlign: "center" }]}>
            New words will be ready tomorrow. Come back for your daily practice.
          </Text>
          <Button title="Back to today" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  const type = i % 4;
  const expected =
    type === 1
      ? word.german
      : type === 2
        ? word.german
        : type === 3
          ? word.exampleGerman
          : "";
  const prompt =
    type === 0
      ? "What does this mean?"
      : type === 1
        ? "Type the German word:"
        : type === 2
          ? `Complete: ${word.exampleGerman.replace(word.german, "___")}`
          : `Translate: ${word.exampleEnglish}`;
  const grade = async (r: Rating, correct = true) => {
    await saveReview(word.id, schedule({}, r), correct);
    if (i + 1 >= cards.length) {
      await completeToday();
      Alert.alert("Session complete", "Great work. Every fucking day.", [
        { text: "Done", onPress: () => router.replace("/") },
      ]);
    } else {
      setI(i + 1);
      setRevealed(false);
      setAnswer("");
      setChecked(null);
    }
  };
  const check = () => {
    const ok =
      normalize(answer) === normalize(expected) ||
      normalize(answer).includes(normalize(expected));
    setChecked(ok);
  };
  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}>
        <View style={s.top}>
          <Text style={[styles.eyebrow, { color: t.accent }]}>
            TODAY’S SESSION · {i + 1}/{cards.length}
          </Text>
          <Text style={[styles.h2, { color: t.text }]}>
            Recognition → recall → production
          </Text>
        </View>
        {type === 0 ? (
          <>
            <WordCard word={word} revealed={revealed} />
            <Text style={[s.prompt, { color: t.muted }]}>{prompt}</Text>
            {!revealed ? (
              <Button title="Reveal answer" onPress={() => setRevealed(true)} />
            ) : (
              <View style={s.ratings}>
                {(["again", "hard", "good", "easy"] as Rating[]).map((r) => (
                  <Button
                    key={r}
                    title={r[0].toUpperCase() + r.slice(1)}
                    variant={r === "again" ? "secondary" : "primary"}
                    onPress={() => grade(r, r !== "again")}
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          <View style={{ gap: 22 }}>
            <View
              style={[
                s.question,
                { backgroundColor: t.surface, borderColor: t.border },
              ]}>
              <Text style={[styles.h2, { color: t.text }]}>
                {type === 1 ? word.english : prompt}
              </Text>
              {type === 3 && (
                <Text style={[styles.muted, { color: t.muted, marginTop: 10 }]}>
                  Use natural German. Punctuation and capitalization do not
                  matter.
                </Text>
              )}
            </View>
            <TextInput
              autoCapitalize="sentences"
              value={answer}
              onChangeText={(x) => {
                setAnswer(x);
                setChecked(null);
              }}
              editable={checked === null}
              placeholder="Your answer"
              placeholderTextColor={t.muted}
              style={[
                s.input,
                {
                  color: t.text,
                  borderColor:
                    checked === null ? t.border : checked ? t.accent : t.danger,
                  backgroundColor: t.surface,
                },
              ]}
            />
            {checked !== null && (
              <Text
                style={[styles.body, { color: checked ? t.accent : t.danger }]}>
                {checked
                  ? "Correct. Gut gemacht."
                  : `Almost — suggested answer: ${expected}`}
              </Text>
            )}
            {checked === null ? (
              <Button title="Check" onPress={check} disabled={!answer.trim()} />
            ) : (
              <View style={s.ratings}>
                <Button
                  title={checked ? "Good" : "Again"}
                  onPress={() => grade(checked ? "good" : "again", checked)}
                />
                <Button
                  title="Next"
                  variant="secondary"
                  onPress={() => grade(checked ? "easy" : "hard", checked)}
                />
              </View>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}
const s = StyleSheet.create({
  top: { paddingTop: 30, paddingBottom: 22, gap: 7 },
  prompt: { fontSize: 17, fontWeight: "600", marginVertical: 22 },
  ratings: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  question: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 22,
    minHeight: 120,
    justifyContent: "center",
  },
  input: { borderWidth: 1, borderRadius: 14, padding: 16, fontSize: 18 },
  center: { flex: 1, justifyContent: "center", gap: 20, alignItems: "stretch" },
});
