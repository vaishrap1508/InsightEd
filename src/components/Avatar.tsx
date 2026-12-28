import React from "react";

interface AvatarProps {
  name: string;
  src?: string | null;
  className?: string;
}

/** Student photo, or their initials when no photo is set. */
export const Avatar: React.FC<AvatarProps> = ({ name, src, className = "" }) => {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={`w-full h-full object-cover ${className}`} />;
  }
  const words = name.trim().split(/\s+/).filter((w) => !/^(dr|prof|mr|mrs|ms)\.?$/i.test(w));
  const initials = ((words[0]?.[0] ?? "S") + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
  return (
    <div
      role="img"
      aria-label={name}
      className={`w-full h-full flex items-center justify-center bg-[#5843E4] text-white font-bold ${className}`}
    >
      {initials}
    </div>
  );
};
