import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { apiGet, apiPatch } from "../lib/api";
import { CoverImage } from "../components/CoverImage";
import { Loading } from "../components/Loading";
import type { SourceType, SourceWithWorks } from "../types";
import styles from "./SourceDetail.module.css";
import { ImageUpload } from "../components/ImageUpload";

export function SourceDetail() {
  const { id } = useParams();
  const [source, setSource] = useState<SourceWithWorks | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [sourceType, setSourceType] = useState<SourceType>("other");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function fetchSource() {
    if (!id) return;
    setLoading(true);
    apiGet<SourceWithWorks>(`/sources/${id}`)
      .then((s) => {
        setSource(s);
        setName(s.name);
        setSourceType(s.source_type);
        setCoverUrl(s.cover_url);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(fetchSource, [id]);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setEditError(null);
    try {
      await apiPatch(`/sources/${id}`, {
        name: name.trim(),
        source_type: sourceType,
        cover_url: coverUrl,
      });
      setEditing(false);
      fetchSource();
    } catch (e) {
      setEditError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading message="Loading source" />;
  if (error) return <p>Error: {error}</p>;
  if (!source) return <p>Source not found.</p>;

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
          <label className={styles.input}>
            Type
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as SourceType)}
              className={styles.select}
            >
              <option value="magazine">Magazine</option>
              <option value="anthology">Anthology</option>
              <option value="website">Website</option>
              <option value="other">Other</option>
            </select>
          </label>
          <div className={styles.field}>
            Cover
            {coverUrl && <CoverImage src={coverUrl} title={name} size="sm" />}
            <ImageUpload onUploaded={(url) => setCoverUrl(url)} />
          </div>
          <button type="submit" disabled={saving} className={styles.saveButton}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            disabled={saving}
            className={styles.cancelButton}
          >
            Cancel
          </button>
          {editError && <p className={styles.error}>{editError}</p>}
        </form>
      ) : (
        <div className={styles.header}>
          <CoverImage src={source.cover_url} title={source.name} size="lg" />
          <div>
            <h1>{source.name}</h1>
            <p className={styles.meta}>{source.source_type}</p>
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
      {source.works.length === 0 ? (
        <p>No works from this source yet.</p>
      ) : (
        <ul className={styles.list}>
          {source.works.map((w) => (
            <li key={w.id} className={styles.item}>
              <CoverImage src={w.cover_url} title={w.title} size="sm" />
              <div className={styles.itemBody}>
                <Link to={`/works/${w.id}`}>{w.title}</Link>
                <span className={styles.meta}>{w.authors.name}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
