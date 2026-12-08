import { NavLink, Link, Outlet } from "react-router";
import { SearchBar } from "./SearchBar";
import { AuthNav } from "./AuthNav";
import styles from "./Layout.module.css";

export function Layout() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <Link to="/" className={styles.brand}>
            Kavya
          </Link>
          <NavLink
            to="/stories"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            Stories
          </NavLink>
          <NavLink
            to="/poetry"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            Poetry
          </NavLink>
          <NavLink
            to="add"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            Add work
          </NavLink>
        </nav>
        <div className={styles.headerRight}>
          <div className={styles.search}>
            <SearchBar />
          </div>
          <AuthNav />
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
