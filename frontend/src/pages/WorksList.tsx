import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../lib/api";
import type { WorkListItem } from "../types";
import styles from "./WorksList.module.css";
import { CoverImage } from "../components/CoverImage";
import { Loading } from "../components/Loading";

type Props = { form?: "short_story" | "poetry" };

export function WorksList({ form }: Props) {
  const [works, setWorks] = useState<WorkListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qs = form ? `?form=${form}` : "";
    setLoading(true);
    apiGet<WorkListItem[]>(`/works${qs}`)
      .then(setWorks)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [form]);

  const themeClass =
    form === "poetry"
      ? "theme-poetry"
      : form === "short_story"
        ? "theme-stories"
        : "";

  if (loading) return <Loading message="Loading works..." />;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className={themeClass}>
      <h1 className={styles.heading}>
        {form === "poetry"
          ? "Poetry"
          : form === "short_story"
            ? "Short stories"
            : "All works"}
      </h1>
      <ul className={styles.list}>
        {works.map((w) => (
          <li key={w.id} className={styles.item}>
            <CoverImage src={w.cover_url} title={w.title} size="sm" />
            <div className={styles.itemBody}>
              <Link to={`/works/${w.id}`} className={styles.link}>
                {w.title}
              </Link>
              <span className={styles.author}>{w.authors.name}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
