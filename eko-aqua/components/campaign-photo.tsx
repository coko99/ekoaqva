export function CampaignPhoto({
  name,
  alt,
  className,
  priority = false,
}: {
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={`/media/kampanja/${name}-mobil.webp`} />
      <img
        src={`/media/kampanja/${name}.webp`}
        alt={alt}
        width={1280}
        height={720}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
