import { useEffect } from "react";
import { isDesktop } from "../lib/platform";

export interface UnsavedChangesPrompt {
  /** "quit" when the app is closing, "close" when a single tab is closing. */
  kind: "quit" | "close";
  names: string[];
}

interface UnsavedChangesDialogProps {
  prompt: UnsavedChangesPrompt;
  /** The changes stay on this computer when they are not exported. */
  kept: boolean;
  busy: boolean;
  onExport: () => void;
  onKeep: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

/** Shown before closing a tab or quitting with changes that are in no PDF file yet. */
export default function UnsavedChangesDialog({
  prompt,
  kept,
  busy,
  onExport,
  onKeep,
  onDiscard,
  onCancel,
}: UnsavedChangesDialogProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel]);

  const single = prompt.names.length === 1;
  const closing = prompt.kind === "close" ? "closing" : "quitting";
  const [save, saved] = isDesktop() ? ["Save", "saved"] : ["Export", "exported"];
  const title = single
    ? `${save} “${prompt.names[0]}” before ${closing}?`
    : `${prompt.names.length} documents have changes you haven’t ${saved}. ${save} them before quitting?`;

  return (
    <div className="modal-backdrop" role="presentation">
      <div
        className="modal unsaved-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="unsaved-title"
        aria-describedby="unsaved-body"
      >
        <h2 id="unsaved-title">{title}</h2>
        <div id="unsaved-body">
          {!single && (
            <ul className="modal-list">
              {prompt.names.map((name, index) => (
                <li key={`${name}-${index}`}>{name}</li>
              ))}
            </ul>
          )}
          <p>
            {kept
              ? "Your PDF file doesn’t have your latest changes yet. They are kept in Editoria, so you can go on later."
              : `Your changes could not be kept on this computer. They will be lost if you don’t ${save.toLowerCase()} them.`}
          </p>
        </div>
        <div className="modal-actions">
          <button className="secondary-button danger" disabled={busy} onClick={onDiscard}>
            Discard changes
          </button>
          <span className="modal-spacer" />
          <button className="secondary-button" disabled={busy} onClick={onCancel}>
            Cancel
          </button>
          {kept && (
            <button className="secondary-button" disabled={busy} onClick={onKeep}>
              {prompt.kind === "close" ? "Close" : "Quit"}
            </button>
          )}
          <button className="primary-button compact" disabled={busy} autoFocus onClick={onExport}>
            {isDesktop() ? (single ? "Save" : "Save all") : single ? "Export…" : "Export all…"}
          </button>
        </div>
      </div>
    </div>
  );
}
