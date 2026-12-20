type LogoVariant = "solid" | "halftone" | "speed" | "panel";

const SOURCES: Record<LogoVariant, string> = {
  solid: "/logo/z-solid.svg",
  halftone: "/logo/z-halftone.svg",
  speed: "/logo/z-speed.svg",
  panel: "/logo/z-panel.svg",
};

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  alt?: string;
}

export function Logo({ variant = "panel", className = "h-8 w-8", alt = "Logo aplikasi" }: LogoProps) {
  return <img src={SOURCES[variant]} alt={alt} className={className} width={32} height={32} />;
}
