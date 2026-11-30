import { useCallback, useEffect, useRef, useState } from "react";
import { apiGet } from "../lib/api";
import { useClickOutside } from "../hooks/useClickOutside";
import styles from "./SearchOrCreate.module.css";

type Option = { id: number; name: string };

export type Selection = { id: number } | { newName: string } | null;

type Props = {
  label: string;
  endpoint: string; // e.g. '/authors'
  value: Selection;
  onChange: (v: Selection) => void;
  placeholder?: string;
};

export function SearchOrCreate({
  label,
  endpoint,
  value,
  onChange,
  placeholder,
}: Props) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<Option[]>([]);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (value !== null) {
      setOpen(false);
      return;
    }
    if (trimmed.length < 2) {
      setOptions([]);
      setOpen(false);
      return;
    }
    const handle = setTimeout(() => {
      apiGet<Option[]>(`${endpoint}?search=${encodeURIComponent(trimmed)}`)
        .then((r) => {
          setOptions(r);
          setOpen(true);
        })
        .catch(() => setOptions([]));
    }, 300);
    return () => clearTimeout(handle);
  }, [query, endpoint]);

  // Click outside closes suggestions
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close);

  function pickExisting(o: Option) {
    onChange({ id: o.id });
    setQuery(o.name);
    setOpen(false);
  }

  function pickNew() {
    const name = query.trim();
    if (!name) return;
    onChange({ newName: name });
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={styles.wrapper}>
      <label className={styles.label}>
        {label}
        {value && "id" in value && (
          <span className={styles.selected}>✓ selected</span>
        )}
        {value && "newName" in value && (
          <span className={styles.willCreate}>
            will create "{value.newName}"
          </span>
        )}
      </label>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(null);
        }}
        placeholder={placeholder ?? "Type to search..."}
        className={styles.input}
      />
      {open && (
        <ul className={styles.dropdown}>
          {options.length === 0 ? (
            <li className={styles.noMatches}>No matches</li>
          ) : (
            options.map((o) => (
              <li key={o.id}>
                <button
                  onClick={() => pickExisting(o)}
                  className={styles.option}
                >
                  {o.name}
                </button>
              </li>
            ))
          )}
          {query.trim().length >= 2 && (
            <li className={styles.addNew}>
              <button onClick={pickNew} className={styles.addNewButton}>
                + Add "{query.trim()}"
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
