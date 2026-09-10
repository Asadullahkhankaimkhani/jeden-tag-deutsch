import * as SQLite from "expo-sqlite";
import { seedWords, VocabularyWord } from "@/data/a1-1";
import { ReviewState } from "@/services/spacedRepetition";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = initializeDatabase();
  }

  return dbPromise;
}

export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync("jeden-tag-deutsch.db");

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS vocabulary (
      id TEXT PRIMARY KEY,
      german TEXT NOT NULL,
      english TEXT NOT NULL,
      article TEXT,
      plural TEXT,
      exampleGerman TEXT NOT NULL,
      exampleEnglish TEXT NOT NULL,
      level TEXT NOT NULL,
      frequencyRank INTEGER,
      partOfSpeech TEXT NOT NULL,
      infinitive TEXT,
      pastTense TEXT,
      pastParticiple TEXT,
      tags TEXT
    );

    CREATE TABLE IF NOT EXISTS reviews (
      wordId TEXT PRIMARY KEY,
      repetitions INTEGER NOT NULL DEFAULT 0,
      interval INTEGER NOT NULL DEFAULT 0,
      easeFactor REAL NOT NULL DEFAULT 2.5,
      dueAt TEXT NOT NULL,
      lastReviewedAt TEXT,
      lapses INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'new'
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity (
      day TEXT PRIMARY KEY,
      completed INTEGER NOT NULL DEFAULT 0,
      reviews INTEGER NOT NULL DEFAULT 0,
      correct INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS vocabulary_frequency_idx
      ON vocabulary(frequencyRank, id);
  `);

  const count = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM vocabulary",
  );

  if (!count?.count) {
    for (const word of seedWords) {
      await db.runAsync(
        "INSERT INTO vocabulary VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        word.id,
        word.german,
        word.english,
        word.article ?? null,
        word.plural ?? null,
        word.exampleGerman,
        word.exampleEnglish,
        word.level,
        word.frequencyRank,
        word.partOfSpeech,
        word.infinitive ?? null,
        word.pastTense ?? null,
        word.pastParticiple ?? null,
        JSON.stringify(word.tags ?? []),
      );
    }
  }

  return db;
}

export async function getDashboard(goal = 10) {
  const db = await getDb();
  const today = day();

  const [learned, due, activity] = await Promise.all([
    db.getFirstAsync<{ c: number }>(
      "SELECT COUNT(*) c FROM reviews WHERE status != ?",
      "new",
    ),
    db.getFirstAsync<{ c: number }>(
      "SELECT COUNT(*) c FROM reviews WHERE dueAt <= ? AND status != ?",
      new Date().toISOString(),
      "new",
    ),
    db.getFirstAsync<{ reviews: number; completed: number }>(
      "SELECT reviews,completed FROM activity WHERE day=?",
      today,
    ),
  ]);

  return {
    learned: learned?.c ?? 0,
    due: due?.c ?? 0,
    todayNew: Math.min(goal, Math.max(0, goal - (activity?.reviews ?? 0))),
    completed: activity?.completed ?? 0,
  };
}

export async function getSessionWords(goal: number) {
  const db = await getDb();

  const due = await db.getAllAsync<VocabularyWord & { repetitions: number }>(
    "SELECT v.*, r.repetitions FROM vocabulary v JOIN reviews r ON r.wordId=v.id WHERE r.dueAt <= ? AND r.status != ? ORDER BY r.dueAt LIMIT 100",
    new Date().toISOString(),
    "new",
  );

  const fresh = await db.getAllAsync<VocabularyWord>(
    "SELECT v.* FROM vocabulary v LEFT JOIN reviews r ON r.wordId=v.id WHERE r.wordId IS NULL ORDER BY v.frequencyRank LIMIT ?",
    goal,
  );

  return [...due, ...fresh];
}

const DEFAULT_WORD_PAGE_SIZE = 50;

export async function getWordsPage(
  query = "",
  limit = DEFAULT_WORD_PAGE_SIZE,
  offset = 0,
) {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 100);
  const safeOffset = Math.max(Math.floor(offset), 0);
  const db = await getDb();
  const q = `%${query}%`;

  const rows = await db.getAllAsync<VocabularyWord>(
    "SELECT * FROM vocabulary WHERE german LIKE ? OR english LIKE ? OR article LIKE ? OR tags LIKE ? ORDER BY frequencyRank, id LIMIT ? OFFSET ?",
    q,
    q,
    q,
    q,
    safeLimit + 1,
    safeOffset,
  );

  return {
    words: rows.slice(0, safeLimit),
    hasMore: rows.length > safeLimit,
  };
}

export async function getWords(query = "") {
  const page = await getWordsPage(query, 100, 0);
  return page.words;
}

export type AddVocabularyInput = {
  german: string;
  english: string;
  article?: VocabularyWord["article"];
  plural?: string;
  exampleGerman?: string;
  exampleEnglish?: string;
};

export type AddVocabularyResult =
  | { status: "added"; word: VocabularyWord }
  | { status: "duplicate"; word: VocabularyWord };

export type UpdateVocabularyResult =
  | { status: "updated"; word: VocabularyWord }
  | { status: "duplicate"; word: VocabularyWord };

function cleanRequired(value: string, field: string, maxLength: number) {
  const cleaned = value.trim().replace(/\s+/g, " ");

  if (!cleaned) {
    throw new Error(`${field} is required.`);
  }

  if (cleaned.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer.`);
  }

  if (/[\u0000-\u001F\u007F]/.test(cleaned)) {
    throw new Error(`${field} contains unsupported characters.`);
  }

  return cleaned;
}

function cleanOptional(value: string | undefined, maxLength: number) {
  if (value === undefined) return null;

  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  if (cleaned.length > maxLength) {
    throw new Error(
      `Optional fields must be ${maxLength} characters or fewer.`,
    );
  }
  if (/[\u0000-\u001F\u007F]/.test(cleaned)) {
    throw new Error("Optional fields contain unsupported characters.");
  }

  return cleaned;
}

export async function addVocabularyWord(
  input: AddVocabularyInput,
): Promise<AddVocabularyResult> {
  const german = cleanRequired(input.german, "German", 100);
  const english = cleanRequired(input.english, "English", 200);
  const plural = cleanOptional(input.plural, 100);
  const exampleGerman = cleanOptional(input.exampleGerman, 300) ?? german;
  const exampleEnglish = cleanOptional(input.exampleEnglish, 300) ?? english;
  const db = await getDb();

  if (input.article && !["der", "die", "das"].includes(input.article)) {
    throw new Error("Article must be der, die, or das.");
  }

  const existing = await db.getFirstAsync<VocabularyWord>(
    "SELECT * FROM vocabulary WHERE LOWER(TRIM(german)) = LOWER(?) LIMIT 1",
    german,
  );

  if (existing) {
    return { status: "duplicate", word: existing };
  }

  const word: VocabularyWord = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    german,
    english,
    article: input.article,
    plural: plural ?? undefined,
    exampleGerman,
    exampleEnglish,
    level: "A1.1",
    frequencyRank: 9999,
    partOfSpeech: "other",
    tags: ["custom"],
  };

  await db.runAsync(
    "INSERT INTO vocabulary VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    word.id,
    word.german,
    word.english,
    word.article ?? null,
    word.plural ?? null,
    word.exampleGerman,
    word.exampleEnglish,
    word.level,
    word.frequencyRank,
    word.partOfSpeech,
    null,
    null,
    null,
    JSON.stringify(word.tags),
  );

  return { status: "added", word };
}

export async function updateVocabularyWord(
  id: string,
  input: AddVocabularyInput,
): Promise<UpdateVocabularyResult> {
  const german = cleanRequired(input.german, "German", 100);
  const english = cleanRequired(input.english, "English", 200);
  const plural = cleanOptional(input.plural, 100);
  const exampleGerman = cleanOptional(input.exampleGerman, 300);
  const exampleEnglish = cleanOptional(input.exampleEnglish, 300);
  const db = await getDb();

  if (input.article && !["der", "die", "das"].includes(input.article)) {
    throw new Error("Article must be der, die, or das.");
  }

  const existing = await db.getFirstAsync<VocabularyWord>(
    "SELECT * FROM vocabulary WHERE LOWER(TRIM(german)) = LOWER(?) AND id != ? LIMIT 1",
    german,
    id,
  );

  if (existing) {
    return { status: "duplicate", word: existing };
  }

  const current = await db.getFirstAsync<VocabularyWord>(
    "SELECT * FROM vocabulary WHERE id = ? LIMIT 1",
    id,
  );

  if (!current) {
    throw new Error("The vocabulary word no longer exists.");
  }

  await db.runAsync(
    "UPDATE vocabulary SET german=?, english=?, article=?, plural=?, exampleGerman=?, exampleEnglish=? WHERE id=?",
    german,
    english,
    input.article ?? null,
    plural,
    exampleGerman ?? german,
    exampleEnglish ?? english,
    id,
  );

  return {
    status: "updated",
    word: {
      ...current,
      german,
      english,
      article: input.article,
      plural: plural ?? undefined,
      exampleGerman: exampleGerman ?? german,
      exampleEnglish: exampleEnglish ?? english,
    },
  };
}

export async function deleteVocabularyWord(id: string) {
  const db = await getDb();
  const result = await db.runAsync("DELETE FROM vocabulary WHERE id=?", id);

  if (!result.changes) {
    throw new Error("The vocabulary word no longer exists.");
  }

  await db.runAsync("DELETE FROM reviews WHERE wordId=?", id);
}

export async function importVocabularyCsv(csv: string) {
  const db = await getDb();

  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const cols = header.split(",").map((x) => x.trim());

  if (!["german", "english", "level"].every((x) => cols.includes(x))) {
    throw new Error("CSV needs german, english, and level columns.");
  }

  let imported = 0;

  for (const line of lines) {
    const values = line.split(",").map((x) => x.trim());

    if (!values[0] || !values[1]) continue;

    const row = Object.fromEntries(cols.map((c, i) => [c, values[i] ?? ""]));

    const id = `custom-${Date.now()}-${imported}`;

    await db.runAsync(
      "INSERT OR REPLACE INTO vocabulary VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      id,
      row.german,
      row.english,
      row.article || null,
      row.plural || null,
      row.exampleGerman || row.german,
      row.exampleEnglish || row.english,
      row.level || "A1.1",
      Number(row.frequencyRank) || 9999,
      row.partOfSpeech || "other",
      null,
      null,
      null,
      JSON.stringify(["imported"]),
    );

    imported++;
  }

  return imported;
}

export async function saveReview(
  wordId: string,
  next: ReviewState,
  correct: boolean,
) {
  const db = await getDb();

  await db.runAsync(
    "INSERT OR REPLACE INTO reviews (wordId,repetitions,interval,easeFactor,dueAt,lastReviewedAt,lapses,status) VALUES (?,?,?,?,?,?,?,?)",
    wordId,
    next.repetitions,
    next.interval,
    next.easeFactor,
    next.dueAt,
    new Date().toISOString(),
    next.lapses,
    next.status,
  );

  const d = day();

  await db.runAsync(
    "INSERT INTO activity(day,reviews,correct,total) VALUES (?,1,?,1) ON CONFLICT(day) DO UPDATE SET reviews=reviews+1,correct=correct+?,total=total+1",
    d,
    correct ? 1 : 0,
    correct ? 1 : 0,
  );
}

export async function getStats() {
  const db = await getDb();

  const [learned, mastered, review, activity] = await Promise.all([
    db.getFirstAsync<{ c: number }>("SELECT COUNT(*) c FROM reviews"),

    db.getFirstAsync<{ c: number }>(
      "SELECT COUNT(*) c FROM reviews WHERE status=?",
      "review",
    ),

    db.getFirstAsync<{ c: number }>(
      "SELECT COALESCE(SUM(reviews),0) c FROM activity",
    ),

    db.getFirstAsync<{ correct: number; total: number }>(
      "SELECT COALESCE(SUM(correct),0) correct, COALESCE(SUM(total),0) total FROM activity",
    ),
  ]);

  return {
    learned: learned?.c ?? 0,
    mastered: mastered?.c ?? 0,
    reviews: review?.c ?? 0,
    accuracy: activity?.total
      ? Math.round((activity.correct / activity.total) * 100)
      : 0,
  };
}

export async function getStreak() {
  const db = await getDb();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const row = await db.getFirstAsync<{ completed: number }>(
      "SELECT completed FROM activity WHERE day=?",
      day(i),
    );

    if (row?.completed) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  return streak;
}

export async function completeToday() {
  const db = await getDb();

  await db.runAsync(
    "INSERT INTO activity(day,completed) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET completed=1",
    day(),
  );
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const db = await getDb();

  const r = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key=?",
    key,
  );

  return r ? JSON.parse(r.value) : fallback;
}

export async function setSetting(key: string, value: unknown) {
  const db = await getDb();

  await db.runAsync(
    "INSERT OR REPLACE INTO settings VALUES (?,?)",
    key,
    JSON.stringify(value),
  );
}

function day(offset = 0) {
  const d = new Date(Date.now() - offset * 86400000);
  return d.toISOString().slice(0, 10);
}
