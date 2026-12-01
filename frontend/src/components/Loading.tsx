import styles from "./Loading.module.css";

type Props = { message?: string };

export function Loading({ message = "Loading" }: Props) {
  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
    </div>
  );
}
