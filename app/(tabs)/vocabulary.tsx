import { useEffect, useRef, useState } from "react";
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
  Pressable,
} from "react-native";
import {
  addVocabularyWord,
  deleteVocabularyWord,
  getWordsPage,
  updateVocabularyWord,
} from "@/database/repository";
import { VocabularyWord } from "@/data/a1-1";
import { Button, Screen, styles, useTheme } from "@/components/ui";
import { AudioButton } from "@/components/AudioButton";
import { Ionicons } from "@expo/vector-icons";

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
const PAGE_SIZE = 50;

export default function Vocabulary() {
  const t = useTheme(),
    [q, setQ] = useState(""),
    [words, setWords] = useState<VocabularyWord[]>([]),
    [hasMore, setHasMore] = useState(true),
    [loading, setLoading] = useState(true),
    [loadingMore, setLoadingMore] = useState(false),
    [form, setForm] = useState<FormState>(emptyForm),
    [showAdd, setShowAdd] = useState(false),
    [editingWord, setEditingWord] = useState<VocabularyWord | null>(null),
    [saving, setSaving] = useState(false),
    [deletingId, setDeletingId] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const currentRequest = ++requestId.current;
    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const page = await getWordsPage(q, PAGE_SIZE, 0);
        if (currentRequest !== requestId.current) return;
        setWords(page.words);
        setHasMore(page.hasMore);
      } finally {
        if (currentRequest === requestId.current) setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [q]);

  const reloadWords = async () => {
    const page = await getWordsPage(q, PAGE_SIZE, 0);
    setWords(page.words);
    setHasMore(page.hasMore);
  };

  const loadMoreWords = async () => {
    if (loading || loadingMore || !hasMore) return;

    const currentRequest = requestId.current;
    setLoadingMore(true);

    try {
      const page = await getWordsPage(q, PAGE_SIZE, words.length);
      if (currentRequest !== requestId.current) return;
      setWords((current) => [...current, ...page.words]);
      setHasMore(page.hasMore);
    } finally {
      setLoadingMore(false);
    }
  };

  const updateForm = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const closeAddForm = (force = false) => {
    if (saving && !force) return;
    setShowAdd(false);
    setEditingWord(null);
    setForm(emptyForm);
  };

  const openAddForm = () => {
    setEditingWord(null);
    setForm(emptyForm);
    setShowAdd(true);
  };

  const openEditForm = (word: VocabularyWord) => {
    setEditingWord(word);
    setForm({
      german: word.german,
      english: word.english,
      article: word.article ?? "",
      plural: word.plural ?? "",
    });
    setShowAdd(true);
  };

  const saveWord = async () => {
    setSaving(true);

    try {
      const input = {
        german: form.german,
        english: form.english,
        article: form.article.trim()
          ? (form.article.trim().toLowerCase() as VocabularyWord["article"])
          : undefined,
        plural: form.plural,
      };
      const result = editingWord
        ? await updateVocabularyWord(editingWord.id, input)
        : await addVocabularyWord(input);

      if (result.status === "duplicate") {
        Alert.alert(
          "Word already exists",
          `“${result.word.german}” is already in your vocabulary.`,
        );
        return;
      }

      await reloadWords();
      closeAddForm(true);
      Alert.alert(
        editingWord ? "Word updated" : "Word added",
        `“${result.word.german}” is ${editingWord ? "updated" : "ready to learn"}.`,
      );
    } catch (error) {
      Alert.alert(
        "Could not add word",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (word: VocabularyWord) => {
    Alert.alert(
      "Delete word?",
      `This will also remove review progress for “${word.german}”.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteWord(word),
        },
      ],
    );
  };

  const deleteWord = async (word: VocabularyWord) => {
    setDeletingId(word.id);

    try {
      await deleteVocabularyWord(word.id);
      await reloadWords();
    } catch (error) {
      Alert.alert(
        "Could not delete word",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Screen>
      <View style={s.top}>
        <View style={s.header}>
          <Text style={[styles.h1, { color: t.text }]}>Vocabulary</Text>
          <Button title="Add word" onPress={openAddForm} />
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
        onEndReached={loadMoreWords}
        onEndReachedThreshold={0.5}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={7}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          loading ? null : (
            <Text style={[styles.muted, s.empty, { color: t.muted }]}>
              No words found.
            </Text>
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <Text style={[styles.muted, s.footer, { color: t.muted }]}>
              Loading more...
            </Text>
          ) : null
        }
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
            <View style={s.rowActions}>
              <AudioButton text={item.german} />
              <Pressable
                accessibilityLabel={`Edit ${item.german}`}
                disabled={deletingId !== null}
                onPress={() => openEditForm(item)}
                hitSlop={8}>
                <Ionicons name="create-outline" size={24} color={t.accent} />
              </Pressable>
              <Pressable
                accessibilityLabel={`Delete ${item.german}`}
                disabled={deletingId !== null}
                onPress={() => confirmDelete(item)}
                hitSlop={8}>
                <Ionicons name="trash-outline" size={24} color={t.danger} />
              </Pressable>
            </View>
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
            <Text style={[styles.h2, { color: t.text }]}>
              {editingWord ? "Edit vocabulary" : "Add vocabulary"}
            </Text>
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
                title={
                  saving
                    ? "Saving..."
                    : editingWord
                      ? "Save changes"
                      : "Add word"
                }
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
  rowActions: { flexDirection: "row", alignItems: "center", gap: 14 },
  empty: { textAlign: "center", paddingTop: 40 },
  footer: { textAlign: "center", paddingVertical: 18 },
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
