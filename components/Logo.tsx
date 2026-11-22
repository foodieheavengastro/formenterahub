import Image from "next/image";

export function Logo({ size = 44 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Image src="/logo-icon.svg" alt="Logo de FormenteraHub" width={size} height={size} priority className="rounded-xl" />
      <span className="text-2xl leading-none tracking-tight text-sea-dark">
        <span className="font-medium">formentera</span>
        <strong className="font-extrabold text-sea">hub</strong>
      </span>
    </span>
  );
}
