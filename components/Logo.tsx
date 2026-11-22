import Image from "next/image";

export function Logo({ size = 44 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Image src="/logo-icon.svg" alt="Logo de FormenteraHub" width={size} height={size} priority />
      <span className="text-2xl tracking-tight text-sea-dark">
        Formentera<strong className="font-bold text-sea">Hub</strong>
      </span>
    </span>
  );
}
