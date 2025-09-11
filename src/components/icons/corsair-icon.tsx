import Image from 'next/image';

interface CorsairIconProps {
  className?: string;
  width?: number;
  height?: number;
}

export function CorsairIcon({ className = "h-8 w-8", width = 32, height = 32 }: CorsairIconProps) {
  return (
    <Image
      src="/corsair-icon.png"
      alt="CORSAIR"
      width={width}
      height={height}
      className={className}
      priority
    />
  );
}
