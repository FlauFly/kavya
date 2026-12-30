import { Link } from "react-router";
import { useSession, signOut } from "../lib/auth-client";
import styles from "./AuthNav.module.css";

export function AuthNav() {
  const { data: session, isPending } = useSession();

  if (isPending) return null;
  if (!session)
    return (
      <Link to="/auth" className={styles.authLink}>
        Sign in
      </Link>
    );

  return (
    <span className={styles.authUser}>
      {session.user.name ?? session.user.email}
      <button onClick={() => signOut()} className={styles.signOutButton}>
        Sign out
      </button>
    </span>
  );
}
