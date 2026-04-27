import * as React from "react";
import { Award } from "lucide-react";

function isProbablyImageUrl(value: string) {
  return (
    /^(https?:\/\/|\/|data:image\/)/i.test(value) ||
    /\.(png|jpe?g|webp|svg|gif)(\?.*)?$/i.test(value)
  );
}

export default function CertificateIcon({
  icon,
  sizeClassName = "w-8 h-8",
  label = "Certificate icon",
}: {
  icon?: string | null;
  sizeClassName?: string;
  label?: string;
}) {
  if (!icon) {
    return <Award className={`${sizeClassName} text-primary`} aria-label={label} />;
  }

  const trimmed = icon.trim();

  if (isProbablyImageUrl(trimmed)) {
    return <img src={trimmed} alt={label} className={sizeClassName} loading="lazy" />;
  }

  // Treat any non-URL string as an emoji/text icon
  return (
    <span
      className={`inline-flex items-center justify-center ${sizeClassName} leading-none text-[1.75rem]`}
      role="img"
      aria-label={label}
    >
      {trimmed}
    </span>
  );
}
