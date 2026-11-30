import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { apiPost, apiPatch, apiDelete } from "../lib/api";
import { useClickOutside } from "../hooks/useClickOutside";
import styles from "./ShelfButton.module.css";

type Log = { id: number; status: "want_to_read" | "read" };

type Props = {
  workId: number;
  log: Log | null;
  onChanged: () => void;
};

export function ShelfButton({ workId, log, onChanged }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const hasLog = log !== null;
  const isWantToRead = log?.status === "want_to_read";
  const isRead = log?.status === "read";

  const label = hasLog ? (isRead ? "Read" : "Want to read") : "Want to read";
  const suffix = hasLog ? " ✎" : "";

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setOpen(false);
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function handleMainClick() {
    if (hasLog) {
      setOpen((o) => !o);
    } else {
      run(() =>
        apiPost("/user-work-logs", { work_id: workId, status: "want_to_read" }),
      );
    }
  }

  function handleCaretClick() {
    setOpen((o) => !o);
  }

  function handleWantToRead() {
    if (isWantToRead) return;
    run(() =>
      log
        ? apiPatch(`/user-work-logs/${log.id}`, { status: "want_to_read" })
        : apiPost("/user-work-logs", {
            work_id: workId,
            status: "want_to_read",
          }),
    );
  }

  function handleRead() {
    setOpen(false);
    navigate(`/works/${workId}/log`);
  }

  function handleRemove() {
    if (!log) return;
    run(() => apiDelete(`/user-work-logs/${log.id}`));
  }

  // Close suggestion box when clicking outside
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close);

  return (
    <div className={styles.wrapper} ref={rootRef}>
      <div className={styles.split}>
        <button
          onClick={handleMainClick}
          disabled={busy}
          className={styles.mainButton}
        >
          {label}
          {suffix}
        </button>
        {!hasLog && (
          <button
            onClick={handleCaretClick}
            disabled={busy}
            aria-label="More options"
            className={styles.caretButton}
          >
            ▼
          </button>
        )}
      </div>

      {open && (
        <ul className={styles.menu}>
          <li>
            <button
              onClick={handleWantToRead}
              disabled={isWantToRead || busy}
              className={styles.menuItem}
            >
              Want to read {isWantToRead ? "✓" : ""}
            </button>
          </li>
          <li>
            <button
              onClick={handleRead}
              disabled={busy}
              className={styles.menuItem}
            >
              Read {isRead ? "✓" : ""}
            </button>
          </li>
          {hasLog && (
            <li>
              <button
                onClick={handleRemove}
                disabled={busy}
                className={styles.menuItem}
              >
                Remove from shelf
              </button>
            </li>
          )}
        </ul>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
