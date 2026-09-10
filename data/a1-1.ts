export type Level = "A1.1" | "A1.2" | "A2.1" | "A2.2" | "B1.1" | "B1.2";
export type Part =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "pronoun"
  | "preposition"
  | "conjunction"
  | "other";
export type VocabularyWord = {
  id: string;
  german: string;
  english: string;
  article?: "der" | "die" | "das";
  plural?: string;
  exampleGerman: string;
  exampleEnglish: string;
  level: Level;
  frequencyRank: number;
  partOfSpeech: Part;
  infinitive?: string;
  pastTense?: string;
  pastParticiple?: string;
  tags?: string[];
};
type Raw = [string, string, Part, string?, string?];
const rows: Raw[] = [
  ["sein", "to be", "verb", "Ich bin heute zu Hause.", "I am at home today."],
  ["haben", "to have", "verb", "Ich habe Zeit.", "I have time."],
  ["werden", "to become", "verb", "Es wird spät.", "It is getting late."],
  ["können", "can", "verb", "Kannst du das machen?", "Can you do that?"],
  ["müssen", "must", "verb", "Ich muss arbeiten.", "I have to work."],
  [
    "wollen",
    "to want",
    "verb",
    "Ich will Deutsch lernen.",
    "I want to learn German.",
  ],
  ["gehen", "to go", "verb", "Ich gehe zur Arbeit.", "I go to work."],
  [
    "kommen",
    "to come",
    "verb",
    "Kommst du morgen?",
    "Are you coming tomorrow?",
  ],
  [
    "machen",
    "to do, make",
    "verb",
    "Was machst du heute?",
    "What are you doing today?",
  ],
  [
    "arbeiten",
    "to work",
    "verb",
    "Ich arbeite in der Küche.",
    "I work in the kitchen.",
  ],
  [
    "lernen",
    "to learn",
    "verb",
    "Wir lernen jeden Tag.",
    "We learn every day.",
  ],
  [
    "sprechen",
    "to speak",
    "verb",
    "Sprechen Sie Deutsch?",
    "Do you speak German?",
  ],
  [
    "verstehen",
    "to understand",
    "verb",
    "Ich habe das nicht verstanden.",
    "I did not understand that.",
  ],
  [
    "wiederholen",
    "to repeat",
    "verb",
    "Kannst du das bitte wiederholen?",
    "Can you repeat that please?",
  ],
  [
    "anfangen",
    "to start",
    "verb",
    "Ich fange um acht Uhr an.",
    "I start at eight.",
  ],
  ["wohnen", "to live", "verb", "Ich wohne in Berlin.", "I live in Berlin."],
  ["essen", "to eat", "verb", "Wir essen zusammen.", "We eat together."],
  ["trinken", "to drink", "verb", "Ich trinke Wasser.", "I drink water."],
  ["kaufen", "to buy", "verb", "Ich kaufe Brot.", "I buy bread."],
  ["brauchen", "to need", "verb", "Ich brauche Hilfe.", "I need help."],
  [
    "geben",
    "to give",
    "verb",
    "Gib mir bitte das Buch.",
    "Please give me the book.",
  ],
  ["nehmen", "to take", "verb", "Ich nehme den Bus.", "I take the bus."],
  [
    "sehen",
    "to see",
    "verb",
    "Ich sehe dich morgen.",
    "I will see you tomorrow.",
  ],
  [
    "finden",
    "to find",
    "verb",
    "Wo finde ich den Bahnhof?",
    "Where do I find the station?",
  ],
  [
    "bleiben",
    "to stay",
    "verb",
    "Ich bleibe heute hier.",
    "I am staying here today.",
  ],
  ["ich", "I", "pronoun"],
  ["du", "you", "pronoun"],
  ["er", "he", "pronoun"],
  ["sie", "she, they", "pronoun"],
  ["wir", "we", "pronoun"],
  ["Sie", "you (formal)", "pronoun"],
  ["mein", "my", "pronoun"],
  ["dein", "your", "pronoun"],
  ["heute", "today", "adverb"],
  ["morgen", "tomorrow", "adverb"],
  ["jetzt", "now", "adverb"],
  ["immer", "always", "adverb"],
  ["auch", "also", "adverb"],
  ["nicht", "not", "adverb"],
  ["bitte", "please", "other"],
  ["danke", "thank you", "other"],
  ["ja", "yes", "other"],
  ["nein", "no", "other"],
  ["sehr", "very", "adverb"],
  ["hier", "here", "adverb"],
  ["dort", "there", "adverb"],
  ["wann", "when", "adverb"],
  ["wie", "how", "adverb"],
  ["was", "what", "pronoun"],
  ["warum", "why", "adverb"],
  ["gut", "good", "adjective"],
  ["groß", "big", "adjective"],
  ["klein", "small", "adjective"],
  ["neu", "new", "adjective"],
  ["alt", "old", "adjective"],
  ["wichtig", "important", "adjective"],
  ["müde", "tired", "adjective"],
  ["krank", "ill", "adjective"],
  ["fertig", "ready", "adjective"],
  ["langsam", "slow", "adjective"],
  ["schnell", "fast", "adjective"],
  ["und", "and", "conjunction"],
  ["oder", "or", "conjunction"],
  ["aber", "but", "conjunction"],
  ["weil", "because", "conjunction"],
  ["mit", "with", "preposition"],
  ["für", "for", "preposition"],
  ["in", "in", "preposition"],
  ["auf", "on", "preposition"],
  ["zu", "to", "preposition"],
  ["von", "from", "preposition"],
  ["um", "at, around", "preposition"],
  ["Arbeit", "work", "noun", "die", "die Arbeiten"],
  ["Zeit", "time", "noun", "die", "die Zeiten"],
  ["Tag", "day", "noun", "der", "die Tage"],
  ["Woche", "week", "noun", "die", "die Wochen"],
  ["Uhr", "clock, o’clock", "noun", "die", "die Uhren"],
  ["Pause", "break", "noun", "die", "die Pausen"],
  ["Haus", "house", "noun", "das", "die Häuser"],
  ["Wohnung", "apartment", "noun", "die", "die Wohnungen"],
  ["Zimmer", "room", "noun", "das", "die Zimmer"],
  ["Tisch", "table", "noun", "der", "die Tische"],
  ["Buch", "book", "noun", "das", "die Bücher"],
  ["Wort", "word", "noun", "das", "die Wörter"],
  ["Deutsch", "German", "noun", "das"],
  ["Mensch", "person", "noun", "der", "die Menschen"],
  ["Familie", "family", "noun", "die", "die Familien"],
  ["Freund", "friend", "noun", "der", "die Freunde"],
  ["Kind", "child", "noun", "das", "die Kinder"],
  ["Frau", "woman", "noun", "die", "die Frauen"],
  ["Mann", "man", "noun", "der", "die Männer"],
  ["Küche", "kitchen", "noun", "die", "die Küchen"],
  ["Wasser", "water", "noun", "das"],
  ["Brot", "bread", "noun", "das"],
  ["Kaffee", "coffee", "noun", "der"],
  ["Bus", "bus", "noun", "der", "die Busse"],
  ["Bahnhof", "station", "noun", "der", "die Bahnhöfe"],
  ["Straße", "street", "noun", "die", "die Straßen"],
  ["Stadt", "city", "noun", "die", "die Städte"],
  ["Geld", "money", "noun", "das"],
  ["Hilfe", "help", "noun", "die"],
  ["Frage", "question", "noun", "die", "die Fragen"],
  ["Antwort", "answer", "noun", "die", "die Antworten"],
  ["Name", "name", "noun", "der", "die Namen"],
  ["Morgen", "morning", "noun", "der", "die Morgen"],
  ["Abend", "evening", "noun", "der", "die Abende"],
  ["Essen", "food", "noun", "das"],
  ["Laden", "shop", "noun", "der", "die Läden"],
  ["Arzt", "doctor", "noun", "der", "die Ärzte"],
  ["Termin", "appointment", "noun", "der", "die Termine"],
  ["Sprache", "language", "noun", "die", "die Sprachen"],
  ["Arbeitsplatz", "workplace", "noun", "der", "die Arbeitsplätze"],
];
export const seedWords: VocabularyWord[] = rows.map(
  ([german, english, part, detail, extra], i) => ({
    id: `a11-${i + 1}`,
    german,
    english,
    article:
      part === "noun" ? (detail as VocabularyWord["article"]) : undefined,
    plural: part === "noun" ? extra : undefined,
    exampleGerman:
      part === "verb" && detail
        ? detail
        : part === "noun"
          ? `Das ist ${detail} ${german}.`
          : `Das Wort ist ${german}.`,
    exampleEnglish:
      part === "verb" && extra
        ? extra
        : part === "noun"
          ? `That is the ${english}.`
          : `The word is ${english}.`,
    level: "A1.1",
    frequencyRank: i + 1,
    partOfSpeech: part,
    infinitive: part === "verb" ? german : undefined,
    tags:
      german === "arbeiten" ||
      german === "anfangen" ||
      german === "Pause" ||
      german === "Arbeitsplatz"
        ? ["Arbeitsdeutsch"]
        : ["frequency"],
  }),
);
