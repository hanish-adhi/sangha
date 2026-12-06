import Link from "next/link";
import { Logo } from "@/components/ui";
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header className="border-b hair"><div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
        <Logo />
        <nav className="flex gap-4 text-sm"><Link href="/app/book">Book</Link><Link href="/app/bookings">My bookings</Link></nav>
      </div></header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
