import { API_BASE } from "../config/api";

export function getProfileImageUrl(user, fallback = null) {
  if (user?.profilePicture) {
    return user.profilePicture.startsWith("http")
      ? user.profilePicture
      : `${API_BASE}${user.profilePicture}`;
  }
  return fallback;
}
