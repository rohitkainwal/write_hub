//~ no avatar upload yet, so we generate one from the username.
//~ same username always gives the same picture, which is good enough for now.
export const getAvatar = (username) => {
  const seed = encodeURIComponent(username || "User");
  return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundColor=059669,047857,10b981`;
};
