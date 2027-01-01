import Link from "next/link";
import { CalendarDays, Compass, LogOut, MapPin, UserRound } from "lucide-react";
import { SagaraLogo } from "@/components/sagara-logo";
import { PwaRegister } from "@/components/pwa-register";

export default function VisitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="visitor-shell">
      <PwaRegister />
      <header className="visitor-header">
        <Link href="/visitor" aria-label="Beranda Pengunjung SAGARA"><SagaraLogo className="sagara-logo-sidebar" /></Link>
        <nav aria-label="Navigasi Pengunjung">
          <Link href="/visitor">Beranda</Link>
          <Link href="/visitor/explore">Eksplorasi</Link>
          <Link href="/visitor/events">Kalender Event</Link>
          <Link href="/visitor/profile">Poin & profil</Link>
        </nav>
        <form action="/api/auth/logout" method="post">
          <button className="button button-outline" type="submit"><LogOut size={15} /> Keluar</button>
        </form>
      </header>
      <main className="visitor-main">{children}</main>
      <nav className="visitor-bottom-nav" aria-label="Navigasi utama Pengunjung">
        <Link href="/visitor"><Compass size={20} /><span>Beranda</span></Link>
        <Link href="/visitor/explore"><MapPin size={20} /><span>Jelajahi</span></Link>
        <Link href="/visitor/events" aria-label="Kalender Event"><CalendarDays size={20} /><span>Event</span></Link>
        <Link href="/visitor/profile"><UserRound size={20} /><span>Profil</span></Link>
      </nav>
    </div>
  );
}
