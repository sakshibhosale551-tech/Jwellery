import { useEffect, useState } from "react";
import { Gem } from "lucide-react";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  loading?: "eager" | "lazy";
  fallbackSrc?: string;
}

export function ProductImage({
  src,
  alt,
  className = "",
  imageClassName = "size-full object-cover",
  loading = "lazy",
  fallbackSrc = "/wattamwar-gold-floral-pendant-set.jpg",
}: ProductImageProps) {
  const [imageSrc, setImageSrc] = useState(src || fallbackSrc);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    setImageSrc(src || fallbackSrc);
    setImageFailed(false);
  }, [src, fallbackSrc]);

  return (
    <div className={`relative ${className}`}>
      {imageFailed ? (
        <div className="grid size-full place-items-center bg-[#EFE7DA] text-[#C6A46A]" role="img" aria-label={`${alt}: image unavailable`}>
          <span className="flex flex-col items-center gap-2 text-center text-[10px] tracking-wide">
            <Gem size={24} strokeWidth={1.25} aria-hidden="true" />
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          onError={() => {
            if (imageSrc !== fallbackSrc) setImageSrc(fallbackSrc);
            else setImageFailed(true);
          }}
          className={imageClassName}
        />
      )}
    </div>
  );
}
