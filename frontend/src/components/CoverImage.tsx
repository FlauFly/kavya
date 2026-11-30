import { useState } from "react";
import styles from "./CoverImage.module.css";

type Props = { src: string | null; title: string; size?: "sm" | "lg" };

export function CoverImage({ src, title, size = "lg" }: Props) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === "lg" ? styles.lg : styles.sm;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        className={`${styles.cover} ${sizeClass}`}
        onError={() => setFailed(true)}
      />
    );
  }
  const initial = title.trim().charAt(0).toUpperCase() || "?";
  return <div className={`${styles.placeholder} ${sizeClass}`}>{initial}</div>;
}
