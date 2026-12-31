/* eslint-disable @next/next/no-img-element */
import { GROUP_PHOTOS, groupPhotoUrl } from "@/lib/group-photos";

interface GroupIconProps {
  groupKey: string;
  size?: number;
  className?: string;
}

/** A small photo of the species that stands for a group. */
export default function GroupIcon({ groupKey, size = 20, className = "" }: GroupIconProps) {
  const photo = GROUP_PHOTOS[groupKey];
  const box = `inline-block shrink-0 rounded-md bg-paper-dark object-cover ${className}`;
  if (!photo) {
    return <span className={box} style={{ width: size, height: size }} aria-hidden="true" />;
  }
  return (
    <img
      src={groupPhotoUrl(photo, "square")}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className={box}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
