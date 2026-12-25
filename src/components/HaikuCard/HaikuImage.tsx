import { useEffect, useState } from "react";

import { asset } from "@/utils/asset";
import { imageSources, indexSpecialImages } from "@/utils/ipfs";

const localImages = indexSpecialImages(
  import.meta.glob<string>("./**/*.{png,jpg,jpeg,gif,webp,avif}", {
    base: "/src/assets/specials",
    eager: true,
    query: "?url&no-inline",
    import: "default",
  }),
);

interface Props {
  src: string;
  alt: string;
  className: string;
  lazy?: boolean;
  defaultImage?: string;
}

export default function HaikuImage(props: Props) {
  return <Artwork key={props.src} {...props} />;
}

function Artwork({
  src,
  alt,
  className,
  lazy,
  defaultImage = "/default.jpg",
}: Props) {
  const [attempt, setAttempt] = useState(0);
  const remote = src.startsWith("ipfs://");
  const urls = remote ? imageSources(src, localImages) : [asset(src)];
  const sources = [...new Set([...urls, asset(defaultImage)])];
  const retry = remote && attempt === sources.length - 1;
  useEffect(() => {
    if (!retry) return;
    const timer = window.setTimeout(() => setAttempt(0), 60_000);
    return () => window.clearTimeout(timer);
  }, [retry]);
  return (
    <img
      src={sources[attempt]}
      alt={alt}
      className={className}
      loading={lazy ? "lazy" : "eager"}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={
        attempt + 1 < sources.length ? () => setAttempt(attempt + 1) : undefined
      }
    />
  );
}
