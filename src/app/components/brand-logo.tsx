import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Link className={`brand ${className}`.trim()} href="/" aria-label="Goldanki home">
      <Image className="brand-logo" src="/goldanki-logo.svg" alt="" width={22} height={34} priority />
      <span>Goldanki</span>
    </Link>
  );
}
