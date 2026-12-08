import { useState } from "react";
import { useNavigate } from "react-router";
import { signIn, signUp } from "../lib/auth-client";
import styles from "./AuthPage.module.css";

export function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result =
        mode === "signup"
          ? await signUp.email({ name, email, password })
          : await signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message ?? "Authentication failed");
      } else {
        navigate("/");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <h1>{mode === "signup" ? "Create an account" : "Sign in"}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {mode === "signup" && (
          <label className={styles.field}>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        )}
        <label className={styles.field}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>
        <button type="submit" disabled={loading} className={styles.submit}>
          {loading
            ? "Please wait..."
            : mode === "signup"
              ? "Sign up"
              : "Sign in"}
        </button>
        {error && <p className={styles.error}>{error}</p>}
      </form>
      <button
        type="button"
        onClick={() => {
          setMode(mode === "signin" ? "signup" : "signin");
          setError(null);
        }}
        className={styles.toggle}
      >
        {mode === "signin"
          ? "Don't have an account? Sign up"
          : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
