import { Link } from "react-router";
import styles from "./Home.module.css";

export function Home() {
  return (
    <div className={styles.home}>
      <h1 className={styles.title}>Kavya</h1>
      <p className={styles.tagline}>Track short stories and poetry</p>
      <div className={styles.choices}>
        <Link to="/stories" className={`${styles.choice} theme-stories`}>
          <span className={styles.choiceTitle}>Stories</span>
          <span className={styles.choiceSub}>Short fiction</span>
        </Link>
        <Link to="/poetry" className={`${styles.choice} theme-poetry`}>
          <span className={styles.choiceTitle}>Poetry</span>
          <span className={styles.choiceSub}>Poems and verse</span>
        </Link>
      </div>
    </div>
  );
}
