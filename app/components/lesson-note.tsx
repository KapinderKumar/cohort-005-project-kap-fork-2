import { useState } from "react";
import { useFetcher } from "react-router";
import { Check, Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import {
  describeNoteDraft,
  type NoteDraftInput,
  type NoteDraftStatus,
} from "~/modules/lesson-notes";

type SavedNote = NoteDraftInput["saved"];

/**
 * The Student's private note on a lesson. Docked under the video's controls
 * when the lesson has one, otherwise a card of its own.
 */
export function LessonNote({
  note,
  standalone = false,
}: {
  note: SavedNote;
  standalone?: boolean;
}) {
  const panel = <LessonNotePanel note={note} />;
  if (!standalone) return panel;
  return <Card className="mb-8 gap-0 py-0">{panel}</Card>;
}

function LessonNotePanel({ note }: { note: SavedNote }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  const view = describeNoteDraft({
    draft,
    saved: note,
    isSaving: fetcher.state !== "idle",
    error: fetcher.data?.error,
  });
  const overLimit = view.status.kind === "too-long";

  return (
    <fetcher.Form method="post" className="space-y-3 p-4">
      <input type="hidden" name="intent" value="save-note" />
      <NoteHeader status={view.status} />

      <Textarea
        id="lesson-note-body"
        name="body"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Jot down what clicked, what to revisit, or a question for later…"
        aria-invalid={overLimit || undefined}
        className="min-h-28 resize-y bg-muted/30 shadow-none"
      />

      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "text-xs tabular-nums",
            overLimit ? "text-red-600" : "text-muted-foreground"
          )}
        >
          {view.length.toLocaleString("en")} /{" "}
          {view.maxLength.toLocaleString("en")}
        </span>
        <Button type="submit" size="sm" disabled={!view.canSave}>
          {view.status.kind === "saving" ? "Saving…" : "Save note"}
        </Button>
      </div>
    </fetcher.Form>
  );
}

function NoteHeader({ status }: { status: NoteDraftStatus }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <NotebookPen className="size-4 text-muted-foreground" />
        <label htmlFor="lesson-note-body" className="text-sm font-semibold">
          Your notes
        </label>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Lock className="size-3" />
          Only you can see these
        </span>
      </div>
      <NoteStatus status={status} />
    </div>
  );
}

function NoteStatus({ status }: { status: NoteDraftStatus }) {
  switch (status.kind) {
    case "saving":
      return <StatusText>Saving…</StatusText>;
    case "unsaved":
      return (
        <StatusText>
          <span className="size-1.5 rounded-full bg-amber-500" />
          Unsaved changes
        </StatusText>
      );
    case "saved":
      return (
        <StatusText>
          <Check className="size-3.5 text-green-600" />
          <span suppressHydrationWarning>
            Saved {formatRelativeTime(status.savedAt)}
          </span>
        </StatusText>
      );
    case "too-long":
      return (
        <StatusText className="text-red-600">
          {status.over.toLocaleString("en")} characters over the limit
        </StatusText>
      );
    case "error":
      return <StatusText className="text-red-600">{status.message}</StatusText>;
    case "empty":
      return null;
  }
}

function StatusText({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <output
      className={cn(
        "flex items-center gap-1.5 text-xs text-muted-foreground",
        className
      )}
    >
      {children}
    </output>
  );
}
