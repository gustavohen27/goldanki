import Image from "next/image";
import Link from "next/link";

export default function BrandLogo() {
  return (
    <Link className="brand" href="/" aria-label="Goldanki home">
      <Image className="brand-logo" src="/goldanki-logo.svg" alt="" width={22} height={34} priority />
      <span>Goldanki</span>
    </Link>
  );
}
