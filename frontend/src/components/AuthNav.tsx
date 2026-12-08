import { Link } from "react-router";
import { useSession, signOut } from "../lib/auth-client";

export function AuthNav() {
  const { data: session, isPending } = useSession();

  if (isPending) return null;
  if (!session) return <Link to="/auth">Sign in</Link>;

  return (
    <span>
      {session.user.name ?? session.user.email}
      <button onClick={() => signOut()}>Sign out</button>
    </span>
  );
}
