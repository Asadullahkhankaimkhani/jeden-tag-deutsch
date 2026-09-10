import * as DocumentPicker from "expo-document-picker";
import { importVocabularyCsv } from "@/database/repository";
export async function chooseAndImportCsv() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["text/csv", "text/comma-separated-values"],
    copyToCacheDirectory: true,
  });
  if (result.canceled) return 0;
  const text = await (await fetch(result.assets[0].uri)).text();
  return importVocabularyCsv(text);
}
