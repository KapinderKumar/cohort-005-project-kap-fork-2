import {
  describeDraft,
  type NoteDraftInput,
  type NoteDraftView,
} from "./lib/draft";

export type {
  NoteDraftInput,
  NoteDraftStatus,
  NoteDraftView,
} from "./lib/draft";

/**
 * What the lesson note editor shows for the Student's current draft: the
 * save status line, whether Save is enabled, and the character count.
 */
export function describeNoteDraft(input: NoteDraftInput): NoteDraftView {
  return describeDraft(input);
}
