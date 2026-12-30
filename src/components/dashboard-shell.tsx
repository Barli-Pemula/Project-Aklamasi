"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Leaf,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { moduleInfo, navigationGroups, simulatedLabel } from "@/lib/sagara-data";
import { DemoDataProvider } from "@/components/demo-data-provider";

const demoRoleDetails = {
  pemerintah: { name: "Dewi Putri", initials: "DP", label: "PEMERINTAH" },
  pengelola: { name: "Made Arta", initials: "MA", label: "PENGELOLA DESTINASI" },
  komunitas: { name: "Komang Sari", initials: "KS", label: "KOMUNITAS & STT" },
} as const;

type DemoRole = keyof typeof demoRoleDetails;

function subscribeToRoleChanges(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getDemoRoleFromUrl(): DemoRole {
  const role = new URLSearchParams(window.location.search).get("role");
  return role === "pengelola" || role === "komunitas" ? role : "pemerintah";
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
          <div className="brand-mark">
            <Compass size={21} strokeWidth={1.8} />
          </div>
          <div>
            <div className="brand-name">SAGARA</div>
            <div className="brand-caption">INTELIJEN PARIWISATA</div>
          </div>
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
          {navigationGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-group-label">{group.label}</p>
              {group.items.map((key) => {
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
                    <Icon size={17} strokeWidth={active ? 2 : 1.8} />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          ))}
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

      <main className="main-column" id="main-content" tabIndex={-1}>
        <header className="topbar">
          <button
            className="icon-button mobile-menu-trigger"
            aria-label="Buka navigasi"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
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
    </div>
  );
}
