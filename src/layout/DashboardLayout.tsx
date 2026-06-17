import { useAuth } from "../auth/AuthContext";
import { MapDashboard } from "../map/MapDashboard";

export function DashboardLayout() {
  const { logout } = useAuth();

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between bg-immersive-blue-black px-6 py-4 text-white">
        <h1 className="text-lg font-semibold">Underserved Youth Dashboard</h1>
        <button
          onClick={logout}
          className="rounded-lg bg-teal-blue px-3 py-1.5 text-sm font-medium transition hover:bg-aqua"
        >
          Log out
        </button>
      </header>
      <main className="flex-1">
        <MapDashboard />
      </main>
    </div>
  );
}
