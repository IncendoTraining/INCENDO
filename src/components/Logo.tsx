const LOGO_SRC = '/assets/images/incendo-logo.webp';
// True pixel size of the source file — passing these as width/height (rather than
// leaving the browser to infer them from the rendered CSS size) stops some mobile
// browsers from using a soft/low-quality downscale before layout settles, which
// showed up as a slightly blurred logo on first paint.
const LOGO_WIDTH = 3106;
const LOGO_HEIGHT = 1124;

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <img
      src={LOGO_SRC}
      alt="INCENDO Training"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      className={`object-contain ${className ?? 'h-10 w-auto'}`}
      style={{ maxHeight: '100%' }}
    />
  );
}
