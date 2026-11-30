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

/**
 * What the lesson note editor shows for the Student's current draft: the
 * save status line, whether Save is enabled, and the character count.
 */
export function describeNoteDraft({
  draft,
  saved,
  isSaving,
  error,
}: NoteDraftInput): NoteDraftView {
  // The action trims before it checks the length and stores the note, so
  // compare and count what it would store, not what is in the textarea.
  const stored = draft.trim();
  const length = stored.length;
  const over = length - MAX_NOTE_LENGTH;
  const dirty = stored !== (saved?.body ?? "");
  // The action rejects a blank note, so a blank draft cannot save.
  const blank = length === 0;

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
