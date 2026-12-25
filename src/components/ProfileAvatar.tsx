type ProfileAvatarProps = {
  name: string;
  size?: "default" | "compact";
};

export default function ProfileAvatar({ name, size = "default" }: ProfileAvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

  return (
    <span
      className={`profile-avatar${size === "compact" ? " profile-avatar--compact" : ""}`}
      role="img"
      aria-label={`${name || "User"} profile`}
    >
      {initials}
    </span>
  );
}
