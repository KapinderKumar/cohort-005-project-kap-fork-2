import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftStatus =
  | { kind: "error"; message: string }
  | { kind: "too-long"; over: number }
  | { kind: "saving" }
  | { kind: "unsaved" }
  | { kind: "saved"; savedAt: string }
  | { kind: "empty" };

export type NoteDraftInput = {
  draft: string;
  saved: { body: string; updatedAt: string } | null;
  isSaving: boolean;
  error: string | undefined;
};

export type NoteDraftView = {
  status: NoteDraftStatus;
  canSave: boolean;
  length: number;
  maxLength: number;
};

export function describeDraft({
  draft,
  saved,
  isSaving,
  error,
}: NoteDraftInput): NoteDraftView {
  const length = draft.length;
  const over = length - MAX_NOTE_LENGTH;
  const dirty = draft !== (saved?.body ?? "");
  // The action trims and rejects a blank note, so a blank draft cannot save.
  const blank = draft.trim().length === 0;

  const canSave = !isSaving && dirty && !blank && over <= 0;

  return {
    status: statusOf({ saved, isSaving, error, dirty, over }),
    canSave,
    length,
    maxLength: MAX_NOTE_LENGTH,
  };
}

function statusOf({
  saved,
  isSaving,
  error,
  dirty,
  over,
}: {
  saved: NoteDraftInput["saved"];
  isSaving: boolean;
  error: string | undefined;
  dirty: boolean;
  over: number;
}): NoteDraftStatus {
  if (isSaving) return { kind: "saving" };
  if (over > 0) return { kind: "too-long", over };
  if (error) return { kind: "error", message: error };
  if (dirty) return { kind: "unsaved" };
  if (saved) return { kind: "saved", savedAt: saved.updatedAt };
  return { kind: "empty" };
}
