import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { apiGet, apiPost } from "../lib/api";
import { ImageUpload } from "../components/ImageUpload";
import { SearchOrCreate, type Selection } from "../components/SearchOrCreate";
import styles from "./AddWorkPage.module.css";

type Genre = { id: number; name: string };
type Language = { id: number; code: string; name: string };

export function AddWorkPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [form, setForm] = useState<"short_story" | "poetry">("short_story");
  const [author, setAuthor] = useState<Selection>(null);
  const [source, setSource] = useState<Selection>(null);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenreIds, setSelectedGenreIds] = useState<number[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [selectedLanguageId, setSelectedLanguageId] = useState<number | "">("");
  const [synopsis, setSynopsis] = useState("");
  const [wordCount, setWordCount] = useState("");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiGet<Genre[]>("/genres"), apiGet<Language[]>("/languages")])
      .then(([g, l]) => {
        setGenres(g);
        setLanguages(l);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function resolveSelection(
    sel: Selection,
    endpoint: string,
    extra?: object,
  ): Promise<number | null> {
    if (sel === null) return null;
    if ("id" in sel) return sel.id;
    const created = await apiPost<{ id: number }>(endpoint, {
      name: sel.newName,
      ...extra,
    });
    return created.id;
  }

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!author) {
      setError("Please choose or create an author");
      return;
    }
    if (!title.trim()) {
      setError("Title is requred");
      return;
    }

    setSaving(true);
    try {
      const authorId = await resolveSelection(author, "/authors");
      const sourceId = await resolveSelection(source, "/sources", {
        source_type: "other",
      });

      const work = await apiPost<{ id: number }>("/works", {
        title: title.trim(),
        form,
        author: authorId,
        original_language_id:
          selectedLanguageId === "" ? null : selectedLanguageId,
        synopsis: synopsis.trim() || null,
        word_count: wordCount === "" ? null : Number(wordCount),
        source_ids: sourceId ? [sourceId] : [],
        genre_ids: selectedGenreIds,
        cover_url: coverUrl,
      });
      navigate(`/works/${work.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h1>Add work</h1>
      <label className={styles.field}>
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={styles.input}
        />
      </label>

      <label className={styles.field}>
        Form
        <select
          value={form}
          onChange={(e) => setForm(e.target.value as "short_story" | "poetry")}
          className={styles.select}
        >
          <option value="short_story">Short story</option>
          <option value="poetry">Poetry</option>
        </select>
      </label>

      <SearchOrCreate
        label="Author"
        endpoint="/authors"
        value={author}
        onChange={setAuthor}
      />

      <SearchOrCreate
        label="Source (optional)"
        endpoint="/sources"
        value={source}
        onChange={setSource}
      />

      <label className={styles.field}>
        Cover image (optional)
        <ImageUpload onUploaded={(url) => setCoverUrl(url)} />
      </label>

      <label className={styles.field}>
        Synopsis (optional)
        <textarea
          value={synopsis}
          onChange={(e) => setSynopsis(e.target.value)}
          rows={3}
          className={styles.textarea}
        />
      </label>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Genres</legend>
        {genres.map((g) => (
          <label key={g.id} className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={selectedGenreIds.includes(g.id)}
              onChange={() =>
                setSelectedGenreIds(
                  selectedGenreIds.includes(g.id)
                    ? selectedGenreIds.filter((x) => x !== g.id)
                    : [...selectedGenreIds, g.id],
                )
              }
            />
            {g.name}
          </label>
        ))}
      </fieldset>

      <label className={styles.field}>
        Original language (optional)
        <select
          value={selectedLanguageId}
          onChange={(e) =>
            setSelectedLanguageId(
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          className={styles.select}
        >
          <option value="">-</option>
          {languages.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        Word count (optional)
        <input
          type="number"
          value={wordCount}
          onChange={(e) => setWordCount(e.target.value)}
          className={styles.input}
        />
      </label>

      <button type="submit" disabled={saving} className={styles.submit}>
        {saving ? "Saving..." : "Add work"}
      </button>
      {error && <p className={styles.message}></p>}
    </form>
  );
}
