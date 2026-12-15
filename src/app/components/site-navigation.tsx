import Link from "next/link";

export default function SiteNavigation() {
  return (
    <nav className="nav" aria-label="Main navigation">
      <Link href="/marketplace">Marketplace</Link>
      <Link href="/#categories">Categories</Link>
      <Link href="/#how-it-works">How it works</Link>
    </nav>
  );
}
