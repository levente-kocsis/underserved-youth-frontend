import { useState, type FormEvent } from "react";
import { useAuth } from "./AuthContext";

export function AuthGate() {
  const { login, isLoading, error } = useAuth();
  const [token, setTokenValue] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await login(token);
    } catch {
      // surfaced via auth context `error` state
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-immersive-blue-black px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-optimistic-icea p-8 shadow-xl"
      >
        <h1 className="text-xl font-semibold text-immersive-blue-black">
          Underserved Youth Dashboard
        </h1>
        <p className="mt-1 text-sm text-immersive-blue-black/70">
          Enter your access token to continue.
        </p>

        <label
          htmlFor="access-token"
          className="mt-6 block text-sm font-medium text-immersive-blue-black"
        >
          Access token
        </label>
        <input
          id="access-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setTokenValue(event.target.value)}
          className="mt-2 w-full rounded-lg border border-teal-blue/30 bg-white px-3 py-2 text-immersive-blue-black outline-none focus:border-aqua focus:ring-2 focus:ring-aqua/40"
        />

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isLoading || token.length === 0}
          className="mt-6 w-full rounded-lg bg-teal-blue px-4 py-2 font-medium text-white transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Verifying…" : "Enter"}
        </button>
      </form>
    </div>
  );
}
