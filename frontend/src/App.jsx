
import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";

const BookParcel = lazy(() => import("./pages/BookParcel"));
const MyParcels = lazy(() => import("./pages/MyParcels"));
const AgentPanel = lazy(() => import("./pages/AgentPanel"));

const App = () => {
  const { token, role } = useAuth();

  return (
    <Suspense fallback={<div className="loading-screen">Loading SwiftParcel...</div>}>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={token ? (role === "agent" || role === "admin" ? "/agent" : "/parcels") : "/login"} replace />}
        />

        <Route
          path="/login"
          element={token ? <Navigate to={role === "agent" || role === "admin" ? "/agent" : "/parcels"} replace /> : <Login />}
        />

        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route element={<Layout />}>
            <Route path="/book" element={<BookParcel />} />
            <Route path="/parcels" element={<MyParcels />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["agent", "admin"]} />}>
          <Route element={<Layout />}>
            <Route path="/agent" element={<AgentPanel />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
