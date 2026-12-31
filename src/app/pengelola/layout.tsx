import Link from "next/link";
import { LayoutDashboard, CalendarDays, LogOut, TicketCheck, Users } from "lucide-react";
import { SagaraLogo } from "@/components/sagara-logo";

export default function PengelolaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="manager-shell">
      <aside className="manager-sidebar">
        <Link className="manager-brand" href="/pengelola" aria-label="Dashboard Pengelola SAGARA">
          <SagaraLogo className="sagara-logo-sidebar" />
        </Link>
        <nav className="manager-nav" aria-label="Navigasi Pengelola">
          <Link href="/pengelola"><LayoutDashboard size={18} /><span>Ringkasan</span></Link>
          <Link href="/pengelola#activities"><CalendarDays size={18} /><span>Kegiatan</span></Link>
          <Link href="/pengelola#community-profile"><Users size={18} /><span>Komunitas</span></Link>
          <Link href="/pengelola/validate"><TicketCheck size={18} /><span>Validasi tiket</span></Link>
        </nav>
        <form action="/api/auth/logout" method="post">
          <button className="manager-logout" type="submit"><LogOut size={17} /><span>Keluar</span></button>
        </form>
      </aside>
      <main className="manager-content">{children}</main>
      <nav className="visitor-bottom-nav pengelola-bottom-nav" aria-label="Navigasi utama Pengelola">
        <Link href="/pengelola"><LayoutDashboard size={20} /><span>Ringkas</span></Link>
        <Link href="/pengelola#activities"><CalendarDays size={20} /><span>Kegiatan</span></Link>
        <Link href="/pengelola#community-profile"><Users size={20} /><span>Komunitas</span></Link>
        <Link href="/pengelola/validate"><TicketCheck size={20} /><span>Validasi</span></Link>
      </nav>
    </div>
  );
}
