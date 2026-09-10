export type Rating = "again" | "hard" | "good" | "easy";
export type ReviewState = {
  repetitions: number;
  interval: number;
  easeFactor: number;
  dueAt: string;
  lapses: number;
  status: "new" | "learning" | "review";
};
export function schedule(
  previous: Partial<ReviewState>,
  rating: Rating,
): ReviewState {
  let repetitions = previous.repetitions ?? 0,
    easeFactor = previous.easeFactor ?? 2.5,
    interval = previous.interval ?? 0,
    lapses = previous.lapses ?? 0;
  if (rating === "again") {
    repetitions = 0;
    interval = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    lapses++;
    return {
      repetitions,
      interval,
      easeFactor,
      lapses,
      status: "learning",
      dueAt: plusMinutes(10),
    };
  }
  repetitions++;
  if (rating === "hard") {
    easeFactor = Math.max(1.3, easeFactor - 0.15);
    interval = repetitions === 1 ? 1 : Math.max(2, Math.round(interval * 1.2));
  }
  if (rating === "good")
    interval =
      repetitions === 1
        ? 1
        : repetitions === 2
          ? 3
          : Math.round(interval * easeFactor);
  if (rating === "easy") {
    easeFactor += 0.15;
    interval =
      repetitions === 1
        ? 4
        : Math.round(Math.max(4, interval * (easeFactor + 0.15)));
  }
  return {
    repetitions,
    interval,
    easeFactor,
    lapses,
    status: repetitions < 2 ? "learning" : "review",
    dueAt: plusDays(interval),
  };
}
const plusDays = (n: number) =>
  new Date(Date.now() + n * 86400000).toISOString();
const plusMinutes = (n: number) =>
  new Date(Date.now() + n * 60000).toISOString();
