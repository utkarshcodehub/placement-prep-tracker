import { useState, useEffect } from "react";

export function useProfile() {
  const [profileId, setProfileId] = useState(() => localStorage.getItem("pt_profile_id"));

  const saveProfileId = (id) => {
    localStorage.setItem("pt_profile_id", id);
    setProfileId(id);
  };

  const clearProfile = () => {
    localStorage.removeItem("pt_profile_id");
    setProfileId(null);
  };

  return { profileId, saveProfileId, clearProfile };
}
