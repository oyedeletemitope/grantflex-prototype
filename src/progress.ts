import { levels, readinessItems } from "./curriculum";
import type { Question } from "./curriculum";
export type Selection = string | Record<string, string>;
export type Session = {
  level: number;
  stage: "learn" | "play" | "prove" | "results";
  index: number;
  selection: Selection;
  checked: "correct" | "incorrect" | null;
  earned: number;
};
export type Progress = {
  version: 1;
  started: boolean;
  awarded: string[];
  completed: string[];
  readiness: Record<string, string>;
  note: string;
  session: Session | null;
};
export const freshProgress = (): Progress => ({
  version: 1,
  started: false,
  awarded: [],
  completed: [],
  readiness: {},
  note: "",
  session: null,
});
export const xp = (p: Progress) => p.awarded.length * 20;
export function isCorrect(q: Question, selection: Selection): boolean {
  return typeof q.answer === "string"
    ? selection === q.answer
    : isRecord(selection) &&
        Object.entries(q.answer).every(
          ([key, value]) => selection[key] === value,
        );
}
export function canCheck(q: Question, selection: Selection): boolean {
  return q.type === "match"
    ? isRecord(selection) && !!q.pairs?.every((p) => !!selection[p.id])
    : typeof selection === "string" && selection.length > 0;
}
export function award(
  p: Progress,
  q: Question,
  selection: Selection,
): Progress {
  if (!p.session || !isCorrect(q, selection)) return p;
  const newAward = !p.awarded.includes(q.id);
  return {
    ...p,
    awarded: newAward ? [...p.awarded, q.id] : p.awarded,
    session: {
      ...p.session,
      selection,
      checked: "correct",
      earned: p.session.earned + (newAward ? 20 : 0),
    },
  };
}
export const unlocked = (p: Progress, index: number) =>
  Number.isInteger(index) &&
  index >= 0 &&
  index < 3 &&
  (index === 0 || p.completed.includes(levels[index - 1].id));
export function complete(p: Progress): Progress {
  const s = p.session;
  if (!s) return p;
  const level = levels[s.level];
  if (!level.questions?.every((q) => p.awarded.includes(q.id))) return p;
  if (
    s.level === 1 &&
    !readinessItems.every((i) =>
      ["ready", "building", "unsure"].includes(p.readiness[i.id]),
    )
  )
    return p;
  return {
    ...p,
    completed: [...new Set([...p.completed, level.id])],
    session: { ...s, stage: "results" },
  };
}
export interface ProgressRepository {
  load(): Progress;
  save(progress: Progress): boolean;
  reset(): boolean;
}
const KEY = "grantflex.progress.v1";
const playable = levels.slice(0, 3);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const has = (record: Record<string, unknown>, key: string) =>
  Object.prototype.hasOwnProperty.call(record, key);

// Browser storage is untrusted input. Reconstruct a bounded, allowlisted record;
// never return the parsed object or use its fields directly in the UI.
export function parseProgress(raw: string | null): Progress {
  const clean = freshProgress();
  if (!raw || raw.length > 50_000) return clean;
  try {
    const p: unknown = JSON.parse(raw);
    if (
      !isRecord(p) ||
      p.version !== 1 ||
      !Array.isArray(p.awarded) ||
      !Array.isArray(p.completed) ||
      !isRecord(p.readiness) ||
      typeof p.note !== "string"
    )
      return clean;
    clean.started = p.started === true;
    clean.note = p.note.slice(0, 1000);
    for (const item of readinessItems) {
      const value = has(p.readiness, item.id)
        ? p.readiness[item.id]
        : undefined;
      if (value === "ready" || value === "building" || value === "unsure")
        clean.readiness[item.id] = value;
    }
    for (const level of playable) {
      if (
        level !== playable[0] &&
        !clean.completed.includes(playable[playable.indexOf(level) - 1].id)
      )
        break;
      for (const q of level.questions!)
        if (p.awarded.includes(q.id)) clean.awarded.push(q.id);
      const checklistDone =
        level.id !== "readiness" ||
        readinessItems.every((i) => !!clean.readiness[i.id]);
      if (
        p.completed.includes(level.id) &&
        level.questions!.every((q) => clean.awarded.includes(q.id)) &&
        checklistDone
      )
        clean.completed.push(level.id);
    }
    const s = p.session;
    if (
      !isRecord(s) ||
      !Number.isInteger(s.level) ||
      !unlocked(clean, s.level as number) ||
      !Number.isInteger(s.index) ||
      (s.index as number) < 0 ||
      (s.index as number) > 4 ||
      !["learn", "play", "prove", "results"].includes(s.stage as string) ||
      !["correct", "incorrect", null].includes(s.checked as null)
    )
      return clean;
    const level = playable[s.level as number];
    const q = level.questions![s.index as number];
    let selection: Selection = "";
    if (q.type === "match" && isRecord(s.selection)) {
      selection = {};
      for (const pair of q.pairs!) {
        const value = has(s.selection, pair.id)
          ? s.selection[pair.id]
          : undefined;
        if (q.targets!.some((t) => t.id === value))
          selection[pair.id] = value as string;
      }
    } else if (
      typeof s.selection === "string" &&
      q.options?.some((o) => o.id === s.selection)
    )
      selection = s.selection;
    const allAnswered = level.questions!.every((q) =>
      clean.awarded.includes(q.id),
    );
    if (s.stage === "prove" && (s.level !== 1 || !allAnswered)) return clean;
    if (s.stage === "results" && !clean.completed.includes(level.id))
      return clean;
    const checked =
      s.checked === "correct"
        ? isCorrect(q, selection) && clean.awarded.includes(q.id)
          ? "correct"
          : null
        : s.checked === "incorrect" &&
            canCheck(q, selection) &&
            !isCorrect(q, selection)
          ? "incorrect"
          : null;
    const earned =
      typeof s.earned === "number" &&
      Number.isInteger(s.earned) &&
      s.earned >= 0 &&
      s.earned % 20 === 0
        ? Math.min(
            s.earned,
            level.questions!.filter((q) => clean.awarded.includes(q.id))
              .length * 20,
          )
        : 0;
    clean.session = {
      level: s.level as number,
      index: s.index as number,
      stage: s.stage as Session["stage"],
      selection,
      checked,
      earned,
    };
    return clean;
  } catch {
    return freshProgress();
  }
}
export class LocalProgressRepository implements ProgressRepository {
  load() {
    try {
      return parseProgress(localStorage.getItem(KEY));
    } catch {
      return freshProgress();
    }
  }
  save(progress: Progress) {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
      return true;
    } catch {
      return false;
    }
  }
  reset() {
    try {
      localStorage.removeItem(KEY);
      return true;
    } catch {
      return false;
    }
  }
}
