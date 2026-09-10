import { useEffect, useState } from "react";
import { FlatList, Text, TextInput, View, StyleSheet } from "react-native";
import { getWords } from "@/database/repository";
import { VocabularyWord } from "@/data/a1-1";
import { Screen, styles, useTheme } from "@/components/ui";
import { AudioButton } from "@/components/AudioButton";
export default function Vocabulary() {
  const t = useTheme(),
    [q, setQ] = useState(""),
    [words, setWords] = useState<VocabularyWord[]>([]);
  useEffect(() => {
    getWords(q).then(setWords);
  }, [q]);
  return (
    <Screen>
      <View style={s.top}>
        <Text style={[styles.h1, { color: t.text }]}>Vocabulary</Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search German or English"
          placeholderTextColor={t.muted}
          style={[
            s.input,
            {
              color: t.text,
              borderColor: t.border,
              backgroundColor: t.surface,
            },
          ]}
        />
      </View>
      <FlatList
        data={words}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={[s.row, { borderBottomColor: t.border }]}>
            <View>
              <Text style={[styles.h2, { color: t.text }]}>
                {item.article ? `${item.article} ${item.german}` : item.german}
              </Text>
              <Text style={[styles.muted, { color: t.muted }]}>
                {item.english}
              </Text>
            </View>
            <AudioButton text={item.german} />
          </View>
        )}
      />
    </Screen>
  );
}
const s = StyleSheet.create({
  top: { paddingTop: 30, gap: 18 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
  row: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
