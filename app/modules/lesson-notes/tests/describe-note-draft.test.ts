import { describe, expect, it } from "vitest";
import { describeNoteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

const saved = {
  body: "Result types beat throwing",
  updatedAt: "2026-11-30T10:00:00Z",
};

describe("describeNoteDraft", () => {
  it("is empty and unsavable before the Student writes anything", () => {
    const view = describeNoteDraft({
      draft: "",
      saved: null,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "empty" });
    expect(view.canSave).toBe(false);
    expect(view.length).toBe(0);
    expect(view.maxLength).toBe(MAX_NOTE_LENGTH);
  });

  it("reports unsaved changes and allows saving a new draft", () => {
    const view = describeNoteDraft({
      draft: "hello",
      saved: null,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "unsaved" });
    expect(view.canSave).toBe(true);
    expect(view.length).toBe(5);
  });

  it("shows when the note was saved while the draft matches it", () => {
    const view = describeNoteDraft({
      draft: saved.body,
      saved,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "saved", savedAt: saved.updatedAt });
    expect(view.canSave).toBe(false);
  });

  it("reports unsaved changes once the draft differs from the saved note", () => {
    const view = describeNoteDraft({
      draft: `${saved.body}!`,
      saved,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "unsaved" });
    expect(view.canSave).toBe(true);
  });

  it("does not allow saving a blank draft", () => {
    const view = describeNoteDraft({
      draft: "   \n ",
      saved,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "unsaved" });
    expect(view.canSave).toBe(false);
  });

  it("disables Save while a save is in flight", () => {
    const view = describeNoteDraft({
      draft: "hello",
      saved: null,
      isSaving: true,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "saving" });
    expect(view.canSave).toBe(false);
  });

  it("accepts a draft exactly at the limit", () => {
    const draft = "a".repeat(MAX_NOTE_LENGTH);
    const view = describeNoteDraft({
      draft,
      saved: null,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "unsaved" });
    expect(view.canSave).toBe(true);
  });

  it("says how far over the limit a draft is and blocks saving", () => {
    const draft = "a".repeat(MAX_NOTE_LENGTH + 3);
    const view = describeNoteDraft({
      draft,
      saved: null,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "too-long", over: 3 });
    expect(view.canSave).toBe(false);
  });

  it("shows the server's error until the Student saves again", () => {
    const view = describeNoteDraft({
      draft: "hello",
      saved: null,
      isSaving: false,
      error: "Nope",
    });
    expect(view.status).toEqual({ kind: "error", message: "Nope" });
    expect(view.canSave).toBe(true);
  });

  it("shows saving over a stale error", () => {
    const view = describeNoteDraft({
      draft: "hello",
      saved: null,
      isSaving: true,
      error: "Nope",
    });
    expect(view.status).toEqual({ kind: "saving" });
  });

  it("treats a draft that differs only by surrounding whitespace as saved", () => {
    // The action trims before storing, so "hello " saves as "hello".
    const view = describeNoteDraft({
      draft: `${saved.body} \n`,
      saved,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "saved", savedAt: saved.updatedAt });
    expect(view.canSave).toBe(false);
  });

  it("measures the limit on the trimmed draft, as the action does", () => {
    const view = describeNoteDraft({
      draft: `${"a".repeat(MAX_NOTE_LENGTH)}   `,
      saved: null,
      isSaving: false,
      error: undefined,
    });
    expect(view.status).toEqual({ kind: "unsaved" });
    expect(view.canSave).toBe(true);
  });
});
