import { useState } from "react";
import { apiPost } from "../lib/api";

type Props = {
  onUploaded: (key: string) => void;
};

export function ImageUpload({ onUploaded }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      // Get presigned URL from backend
      const { url, readableUrl } = await apiPost<{
        url: string;
        key: string;
        readableUrl: string;
      }>("/upload-url", {
        contentType: file.type,
      });
      // Upload directly to Neon Object Storage
      const res = await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!res.ok) throw new Error("Upload filed");
      onUploaded(readableUrl);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        disabled={uploading}
      />
      {uploading && <span>Uploading...</span>}
      {error && <span style={{ color: "var(--error)" }}>{error}</span>}
    </div>
  );
}
