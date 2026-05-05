import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useProfile } from "./hooks/useProfile";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const { profileId, saveProfileId, clearProfile } = useProfile();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/onboarding"
          element={<Onboarding onSuccess={saveProfileId} />}
        />
        <Route
          path="/dashboard"
          element={
            profileId
              ? <Dashboard profileId={profileId} onClear={clearProfile} />
              : <Navigate to="/onboarding" />
          }
        />
        <Route
          path="*"
          element={<Navigate to={profileId ? "/dashboard" : "/onboarding"} />}
        />
      </Routes>
    </BrowserRouter>
  );
}