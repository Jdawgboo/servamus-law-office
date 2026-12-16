import Image from "next/image";

/**
 * Editorial portrait. Until a photograph is supplied it renders a consistent,
 * intentional placeholder in the brand's blue-grey palette (4:5 ratio).
 * Art direction for final photography: soft, even daylight; pale neutral
 * background; head-and-shoulders, eye-line at upper third; monochrome-leaning grade.
 */
export function Portrait({
  src, name, className, sizes = "(min-width: 1024px) 30vw, 90vw", priority = false,
}: { src: string | null; name: string; className?: string; sizes?: string; priority?: boolean }) {
  const uid = `p${name.replace(/[^a-z0-9]/gi, "").slice(-24)}`;
  return (
    <figure className={`portrait ${className ?? ""}`}>
      {src ? (
        <Image src={src} alt={`Portrait of ${name}`} fill sizes={sizes} priority={priority} className="portrait__img" />
      ) : (
        <>
          <svg className="portrait__placeholder" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Portrait placeholder for ${name}`}>
            <defs>
              <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0" stopColor="#F2F5F7" />
                <stop offset="1" stopColor="#DCE4EA" />
              </linearGradient>
              <radialGradient id={`${uid}l`} cx="0.3" cy="0.2" r="0.8">
                <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
                <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="400" height="500" fill={`url(#${uid}g)`} />
            <rect width="400" height="500" fill={`url(#${uid}l)`} />
            <g fill="#C2CFD9" opacity="0.75">
              <ellipse cx="200" cy="205" rx="62" ry="76" />
              <path d="M58 500c6-96 64-160 142-160s136 64 142 160z" />
            </g>
          </svg>
          <figcaption className="portrait__caption">Portrait to be supplied</figcaption>
        </>
      )}
    </figure>
  );
}
