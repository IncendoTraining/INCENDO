const LOGO_SRC = '/assets/images/incendo-logo.webp';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <img
      src={LOGO_SRC}
      alt="INCENDO Training"
      className={`object-contain ${className ?? 'h-10 w-auto'}`}
      style={{ maxHeight: '100%' }}
    />
  );
}
