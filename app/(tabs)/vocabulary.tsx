import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { addVocabularyWord, getWords } from "@/database/repository";
import { VocabularyWord } from "@/data/a1-1";
import { Button, Screen, styles, useTheme } from "@/components/ui";
import { AudioButton } from "@/components/AudioButton";

type FormState = {
  german: string;
  english: string;
  article: string;
  plural: string;
};

const emptyForm: FormState = {
  german: "",
  english: "",
  article: "",
  plural: "",
};

export default function Vocabulary() {
  const t = useTheme(),
    [q, setQ] = useState(""),
    [words, setWords] = useState<VocabularyWord[]>([]),
    [form, setForm] = useState<FormState>(emptyForm),
    [showAdd, setShowAdd] = useState(false),
    [saving, setSaving] = useState(false);

  useEffect(() => {
    getWords(q).then(setWords);
  }, [q]);

  const updateForm = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const closeAddForm = (force = false) => {
    if (saving && !force) return;
    setShowAdd(false);
    setForm(emptyForm);
  };

  const saveWord = async () => {
    setSaving(true);

    try {
      const result = await addVocabularyWord({
        german: form.german,
        english: form.english,
        article: form.article.trim()
          ? (form.article.trim().toLowerCase() as VocabularyWord["article"])
          : undefined,
        plural: form.plural,
      });

      if (result.status === "duplicate") {
        Alert.alert(
          "Word already exists",
          `“${result.word.german}” is already in your vocabulary.`,
        );
        return;
      }

      setWords(await getWords(q));
      closeAddForm(true);
      Alert.alert("Word added", `“${result.word.german}” is ready to learn.`);
    } catch (error) {
      Alert.alert(
        "Could not add word",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={s.top}>
        <View style={s.header}>
          <Text style={[styles.h1, { color: t.text }]}>Vocabulary</Text>
          <Button title="Add word" onPress={() => setShowAdd(true)} />
        </View>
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
      <Modal
        visible={showAdd}
        animationType="slide"
        transparent
        onRequestClose={() => closeAddForm()}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={s.modalBackdrop}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              s.modalContent,
              { backgroundColor: t.surface },
            ]}
            style={s.modalSheet}>
            <Text style={[styles.h2, { color: t.text }]}>Add vocabulary</Text>
            <Text style={[styles.muted, { color: t.muted }]}>
              German and English are required. Existing German words are not
              added twice.
            </Text>
            <TextInput
              autoFocus
              value={form.german}
              onChangeText={(value) => updateForm("german", value)}
              placeholder="German word"
              placeholderTextColor={t.muted}
              style={[s.formInput, { color: t.text, borderColor: t.border }]}
              maxLength={100}
            />
            <TextInput
              value={form.english}
              onChangeText={(value) => updateForm("english", value)}
              placeholder="English meaning"
              placeholderTextColor={t.muted}
              style={[s.formInput, { color: t.text, borderColor: t.border }]}
              maxLength={200}
            />
            <TextInput
              value={form.article}
              onChangeText={(value) => updateForm("article", value)}
              placeholder="Article (der, die, or das)"
              placeholderTextColor={t.muted}
              style={[s.formInput, { color: t.text, borderColor: t.border }]}
              autoCapitalize="none"
              maxLength={4}
            />
            <TextInput
              value={form.plural}
              onChangeText={(value) => updateForm("plural", value)}
              placeholder="Plural (optional)"
              placeholderTextColor={t.muted}
              style={[s.formInput, { color: t.text, borderColor: t.border }]}
              maxLength={100}
            />
            <View style={s.modalActions}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={closeAddForm}
                disabled={saving}
              />
              <Button
                title={saving ? "Adding..." : "Add word"}
                onPress={saveWord}
                disabled={saving}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}
const s = StyleSheet.create({
  top: { paddingTop: 30, gap: 18 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalSheet: { maxHeight: "88%" },
  modalContent: {
    padding: 22,
    gap: 14,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  formInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  row: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
