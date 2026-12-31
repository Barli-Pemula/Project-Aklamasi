"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Leaf,
  LogOut,
  Map,
  Menu,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { moduleInfo, simulatedLabel, type ModuleKey } from "@/lib/sagara-data";
import { DemoDataProvider } from "@/components/demo-data-provider";
import { SagaraLogo } from "@/components/sagara-logo";

const demoRoleDetails = {
  pemerintah: { name: "Pemerintah Provinsi Bali", initials: "PB", label: "PEMERINTAH" },
  pengelola_komunitas: { name: "Komang Sari", initials: "KS", label: "PENGELOLA (KOMUNITAS)" },
  pengunjung: { name: "Pengunjung SAGARA", initials: "PS", label: "PENGUNJUNG" },
} as const;

type DemoRole = keyof typeof demoRoleDetails;

const primaryNavigation: { key: ModuleKey; label: string; icon: typeof Compass }[] = [
  { key: "overview", label: "Beranda", icon: Compass },
  { key: "spatial", label: "Peta", icon: Map },
  { key: "equity", label: "Analitik", icon: BarChart3 },
  { key: "community", label: "Komunitas", icon: Users },
  { key: "settings", label: "Pengaturan", icon: Settings2 },
];

const desktopNavigation: { key: ModuleKey; label: string }[] = [
  { key: "overview", label: "Beranda" },
  { key: "spatial", label: "Peta Spasial" },
  { key: "equity", label: "Analisis Wilayah" },
  { key: "ai", label: "AI Decision" },
  { key: "environment", label: "Lingkungan" },
  { key: "pwa", label: "PWA & Konservasi" },
  { key: "community", label: "Komunitas" },
  { key: "interventions", label: "Intervensi" },
  { key: "impact", label: "Dampak & SDGs" },
  { key: "reports", label: "Laporan" },
  { key: "settings", label: "Pengaturan" },
];

function subscribeToRoleChanges(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getDemoRoleFromUrl(): DemoRole {
  const role = new URLSearchParams(window.location.search).get("role");
  if (role === "pemerintah") return "pemerintah";
  if (role === "pengunjung") return "pengunjung";
  return "pengelola_komunitas";
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const demoRole = useSyncExternalStore(
    subscribeToRoleChanges,
    getDemoRoleFromUrl,
    (): DemoRole => "pemerintah",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const activeKey =
    Object.entries(moduleInfo).find(([, item]) => item.href === pathname)?.[0] ??
    "overview";
  const activeInfo = moduleInfo[activeKey as keyof typeof moduleInfo];
  const user = demoRoleDetails[demoRole];
  const searchResults = Object.entries(moduleInfo).filter(([, item]) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      {mobileOpen && (
        <button
          aria-label="Tutup menu"
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <Link className="dashboard-brand-link" href="/dashboard" aria-label="Beranda SAGARA">
            <SagaraLogo className="sagara-logo-sidebar" />
          </Link>
          <button
            className="icon-button sidebar-close"
            aria-label="Tutup navigasi"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-project">
          <div className="project-icon"><Leaf size={17} /></div>
          <div className="project-copy">
            <strong>Provinsi Bali</strong>
            <span>Ruang kerja aktif</span>
          </div>
          <ChevronDown size={15} className="project-chevron" />
        </div>

        <nav className="side-nav" aria-label="Navigasi utama">
          <div className="nav-group">
            {desktopNavigation.map(({ key, label }) => {
              const item = moduleInfo[key];
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  className={`nav-link ${active ? "nav-link-active" : ""}`}
                  href={item.href}
                  key={key}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="sidebar-bottom">
          <Link href="/dashboard/reports" className="help-card">
            <div className="help-icon"><CircleHelp size={17} /></div>
            <div>
              <strong>Butuh panduan?</strong>
              <span>Jelajahi cara kerja SAGARA.</span>
            </div>
            <ChevronRight size={15} />
          </Link>
          <div className="sidebar-user">
            <div className="avatar">{user.initials}</div>
            <div className="user-copy">
              <strong>{user.name}</strong>
              <span>{user.label}</span>
            </div>
            <button
              className="icon-button user-menu-trigger"
              aria-label="Menu profil pengguna"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen((value) => !value)}
            >
              <ChevronDown size={16} />
            </button>
            {profileOpen && (
              <div className="profile-menu">
                <Link href="/dashboard/settings" onClick={() => setProfileOpen(false)}>
                  <ShieldCheck size={15} /> Preferensi akun
                </Link>
                <Link href="/login">
                  <LogOut size={15} /> Keluar dari demo
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className={`main-column${pathname === "/dashboard" ? " is-overview" : ""}`} id="main-content" tabIndex={-1}>
        <header className="topbar">
          <button
            className="icon-button mobile-menu-trigger"
            aria-label="Buka navigasi"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <Link className="mobile-brand" href="/dashboard" aria-label="SAGARA, beranda">
            <SagaraLogo className="sagara-logo-mobile" />
          </Link>
          <div className="breadcrumbs">
            <span className="crumb-home">SAGARA</span>
            <ChevronRight size={14} />
            <span>{activeInfo.title}</span>
          </div>
          <div className="topbar-actions">
            <div className={`global-search-wrap ${searchOpen ? "search-open" : ""}`}>
              <label className="global-search" onClick={() => setSearchOpen(true)}>
              <Search size={16} />
              <input
                ref={searchInputRef}
                aria-label="Cari modul"
                placeholder="Cari modul..."
                value={searchTerm}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => setSearchTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false);
                  if (event.key === "Enter" && searchResults[0]) {
                    router.push(searchResults[0][1].href);
                    setSearchOpen(false);
                    setSearchTerm("");
                  }
                }}
              />
              <kbd>⌘ K</kbd>
              </label>
              {searchOpen && (
                <div className="search-popover">
                  <div className="search-popover-heading">{searchTerm ? "HASIL PENCARIAN" : "MODUL SAGARA"}</div>
                  {searchResults.length ? searchResults.slice(0, 5).map(([key, item]) => {
                    const Icon = item.icon;
                    return <Link key={key} href={item.href} onClick={() => { setSearchOpen(false); setSearchTerm(""); }}><Icon size={15} /><span>{item.title}</span><ChevronRight size={13} /></Link>;
                  }) : <span className="search-empty">Tidak ada modul yang cocok.</span>}
                  <button onClick={() => { setSearchOpen(false); setSearchTerm(""); }}>Tutup pencarian</button>
                </div>
              )}
            </div>
            <span className="topbar-demo-mode"><span className="demo-pulse" />Mode Demonstrasi</span>
            <div className="popover-wrap">
              <button
                className={`icon-button notification-button ${notificationsOpen ? "is-selected" : ""}`}
                aria-label="Notifikasi"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((value) => !value)}
              >
                <Bell size={18} />
                <span className="notification-dot" />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="popover-title">
                    <strong>Pembaruan terbaru</strong>
                    <span>CONTOH DEMO</span>
                  </div>
                  <div className="notification-item">
                    <span className="notification-icon warning"><Leaf size={15} /></span>
                    <div><strong>Tekanan lingkungan meningkat</strong><small>Koridor Canggu · notifikasi simulasi</small></div>
                  </div>
                  <div className="notification-item">
                    <span className="notification-icon success"><ShieldCheck size={15} /></span>
                    <div><strong>Laporan komunitas diterima</strong><small>Pemuteran · notifikasi simulasi</small></div>
                  </div>
                </div>
              )}
            </div>
            <div className="topbar-divider" />
            <div className="topbar-user">
              <div className="avatar avatar-small">{user.initials}</div>
              <div><strong>{user.name}</strong><span>{user.label}</span></div>
            </div>
          </div>
        </header>
        <div className="demo-banner">
          <span className="demo-pulse" />
          <span>{simulatedLabel}</span>
          <span className="demo-separator">|</span>
          <span>Angka dan peta untuk eksplorasi konsep, bukan statistik resmi.</span>
          <Link href="/dashboard/settings">Tentang data</Link>
        </div>
        <DemoDataProvider><div className="page-content">{children}</div></DemoDataProvider>
      </main>
      <nav className="mobile-bottom-nav" aria-label="Navigasi utama">
        {primaryNavigation.map(({ key, label, icon: Icon }) => {
          const active = pathname === moduleInfo[key].href;
          return (
            <Link
              href={moduleInfo[key].href}
              key={key}
              className={`mobile-bottom-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={22} strokeWidth={active ? 2.3 : 1.9} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
