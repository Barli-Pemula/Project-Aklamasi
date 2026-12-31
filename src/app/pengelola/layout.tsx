import Link from "next/link";
import { Activity, CalendarDays, LogOut, TicketCheck, Users } from "lucide-react";
import { SagaraLogo } from "@/components/sagara-logo";

export default function PengelolaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="visitor-shell">
      <header className="visitor-header">
        <Link href="/pengelola" aria-label="Dashboard Pengelola SAGARA"><SagaraLogo className="sagara-logo-sidebar" /></Link>
        <nav aria-label="Navigasi Pengelola">
          <Link href="/pengelola">Dashboard</Link>
          <Link href="/pengelola/validate">Validasi tiket</Link>
        </nav>
        <form action="/api/auth/logout" method="post">
          <button className="button button-outline" type="submit"><LogOut size={15} /> Keluar</button>
        </form>
      </header>
      <main className="visitor-main">{children}</main>
      <nav className="visitor-bottom-nav pengelola-bottom-nav" aria-label="Navigasi utama Pengelola">
        <Link href="/pengelola"><Activity size={20} /><span>Dashboard</span></Link>
        <Link href="/pengelola#activities"><CalendarDays size={20} /><span>Kegiatan</span></Link>
        <Link href="/pengelola#community-profile"><Users size={20} /><span>Komunitas</span></Link>
        <Link href="/pengelola/validate"><TicketCheck size={20} /><span>Validasi</span></Link>
      </nav>
    </div>
  );
}
