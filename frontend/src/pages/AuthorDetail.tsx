import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { apiGet, apiPatch } from "../lib/api";
import { CoverImage } from "../components/CoverImage";
import { Loading } from "../components/Loading";
import type { AuthorWithWorks } from "../types";
import styles from "./AuthorDetail.module.css";

export function AuthorDetail() {
  const { id } = useParams();
  const [author, setAuthor] = useState<AuthorWithWorks | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function fetchAuthor() {
    if (!id) return;
    setLoading(true);
    apiGet<AuthorWithWorks>(`/authors/${id}`)
      .then((a) => {
        setAuthor(a);
        setName(a.name);
        setBio(a.bio ?? "");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(fetchAuthor, [id]);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setEditError(null);
    try {
      await apiPatch(`/authors/${id}`, {
        name: name.trim(),
        bio: bio.trim() || null,
      });
      setEditing(false);
      fetchAuthor();
    } catch (e) {
      setEditError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading message="Loading author" />;
  if (error) return <p>Error: {error}</p>;
  if (!author) return <p>Author not found</p>;

  return (
    <div>
      <Link to="/">← Back to works</Link>

      {editing ? (
        <form onSubmit={handleSave} className={styles.editForm}>
          <label className={styles.field}>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Bio
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className={styles.textarea}
            />
          </label>
          <div className={styles.actions}>
            <button
              type="submit"
              disabled={saving}
              className={styles.saveButton}
            >
              {saving ? "Saving" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
          {editError && <p className={styles.error}>{editError}</p>}
        </form>
      ) : (
        <div className={styles.header}>
          <div>
            <h1>{author.name}</h1>
            {author.bio && <p className={styles.bio}>{author.bio}</p>}
          </div>
          <button
            type="button"
            className={styles.editButton}
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        </div>
      )}

      <h2>Works</h2>
      {author.works.length === 0 ? (
        <p>No works yet.</p>
      ) : (
        <ul className={styles.list}>
          {author.works.map((w) => (
            <li key={w.id} className={styles.item}>
              <CoverImage src={w.cover_url} title={w.title} size="sm" />
              <div className={styles.itemBody}>
                <Link to={`/works/${w.id}`}>{w.title}</Link>
                <span className={styles.meta}>
                  {w.form === "poetry" ? "Poetry" : "Short story"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
