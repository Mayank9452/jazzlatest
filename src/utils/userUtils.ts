/**
 * Resolves the user's avatar filename (e.g. "9.png") strictly from Redux state,
 * prioritizing `jazzProfile.profileInfo` (populated by `fetchJazzProfileThunk`)
 * and falling back to `jazzHome` data before defaulting.
 */
export const resolveUserAvatar = (
  profileInfo?: any,
  fallbackData?: any,
  defaultAvatar = "9.png"
): string => {
  const profileUser = profileInfo?.userInfo || profileInfo?.data?.userInfo;
  const fallbackUser = fallbackData?.userInfo || fallbackData?.data?.userInfo;

  const rawImg =
    profileUser?.user_image ||
    profileUser?.user_profile_img ||
    fallbackUser?.user_image ||
    fallbackUser?.user_profile_img;

  if (!rawImg) return defaultAvatar;
  const trimmed = String(rawImg).trim();
  if (!trimmed) return defaultAvatar;
  return trimmed.endsWith(".png") ? trimmed : `${trimmed}.png`;
};
