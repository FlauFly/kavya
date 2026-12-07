import { useEffect, useState, useRef, useCallback } from "react";
import { apiGet } from "../lib/api";
import styles from "./MultiSelect.module.css";
import { useClickOutside } from "../hooks/useClickOutside";
import type { NamedEntity } from "../types";

type Option = NamedEntity;

type Props = {
  label: string;
  endpoint: string;
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  placeholder?: string;
};

export function MultiSelect({
  label,
  endpoint,
  selectedIds,
  onChange,
  placeholder,
}: Props) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<Option[]>([]);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<Option[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const available = options.filter((o) => !selectedIds.includes(o.id));

  // Fetch the full catalog once to resolve selectedIds -> names (for chips)
  useEffect(() => {
    apiGet<Option[]>(endpoint)
      .then((all) => setChosen(all.filter((o) => selectedIds.includes(o.id))))
      .catch(() => {});
  }, [endpoint, selectedIds]);

  // Search as you type
  useEffect(() => {
    const trimmed = query.trim();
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

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close);

  function add(o: Option) {
    if (!selectedIds.includes(o.id)) onChange([...selectedIds, o.id]);
    setQuery("");
    setOpen(false);
  }

  function remove(id: number) {
    onChange(selectedIds.filter((x) => x !== id));
  }

  return (
    <div className={styles.wrapper} ref={rootRef}>
      <label className={styles.label}>{label}</label>

      <div className={styles.chips}>
        {chosen.map((o) => (
          <span key={o.id} className={styles.chip}>
            {o.name}
            <button
              type="button"
              onClick={() => remove(o.id)}
              aria-label={`Remove ${o.name}`}
              className={styles.chipRemove}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder ?? "Type to search..."}
          className={styles.input}
        />
      </div>

      {open && (
        <ul className={styles.dropdown}>
          {available.length === 0 ? (
            <li className={styles.noMatches}>No matches</li>
          ) : (
            available
              .filter((o) => !selectedIds.includes(o.id))
              .map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => add(o)}
                    className={styles.option}
                  >
                    {o.name}
                  </button>
                </li>
              ))
          )}
        </ul>
      )}
    </div>
  );
}
