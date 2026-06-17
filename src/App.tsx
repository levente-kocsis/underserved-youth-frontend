import { useAuth } from "./auth/AuthContext";
import { AuthGate } from "./auth/AuthGate";
import { DashboardLayout } from "./layout/DashboardLayout";

function App() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <DashboardLayout /> : <AuthGate />;
}

export default App;
