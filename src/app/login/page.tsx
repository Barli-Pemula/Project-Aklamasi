"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Compass,
  Eye,
  EyeOff,
  HandHeart,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import welcomePhoto from "../../../public/balinese-welcome.webp";

const roles = [
  {
    id: "pemerintah",
    title: "Pemerintah",
    detail: "Dinas & pembuat kebijakan",
    demoEmail: "dinas@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: Landmark,
  },
  {
    id: "pengelola",
    title: "Pengelola",
    detail: "Destinasi & kawasan wisata",
    demoEmail: "pengelola@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: Building2,
  },
  {
    id: "komunitas",
    title: "Komunitas",
    detail: "Warga lokal & STT",
    demoEmail: "komunitas@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: HandHeart,
  },
] as const;

type DemoRole = (typeof roles)[number]["id"];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedRole, setSelectedRole] = useState<DemoRole>("pemerintah");
  const [email, setEmail] = useState<string>(roles[0].demoEmail);
  const [password, setPassword] = useState<string>(roles[0].demoPassword);

  function enterDemo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const roleTitle = roles.find((role) => role.id === selectedRole)?.title;
    setNotice(`Membuka ruang kerja demo sebagai ${roleTitle}.`);
    window.setTimeout(() => router.push(`/dashboard?role=${selectedRole}`), 650);
  }

  return (
    <main className="login-page">
      <div className="login-side">
        <Image
          src={welcomePhoto}
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 100vw, 42vw"
          className="login-photo"
        />
        <div className="login-photo-shade" />
        <Link href="/" className="brand-lockup public-brand">
          <div className="brand-mark"><Compass size={21} /></div>
          <div><div className="brand-name">SAGARA</div><div className="brand-caption">INTELIJEN PARIWISATA</div></div>
        </Link>
        <div className="login-side-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> SALAM HANGAT DARI BALI</div>
          <h1>Menjaga harmoni, membuka kemungkinan.</h1>
          <p>Intelijen wilayah untuk masa depan pariwisata Bali yang lebih seimbang.</p>
        </div>
        <div className="login-side-footer"><ShieldCheck size={16} /> Foto budaya lokal · demo tanpa autentikasi</div>
      </div>
      <section className="login-main">
        <Link href="/" className="login-back"><ArrowLeft size={15} /> Kembali</Link>
        <div className="login-card">
          <div className="login-heading"><span className="login-icon"><Compass size={20} /></span><span className="demo-badge">RUANG DEMO</span></div>
          <h2>Selamat datang kembali.</h2>
          <p>Pilih peran untuk melihat ruang kerja SAGARA.</p>
          <div className="role-options" role="group" aria-label="Pilih peran akun">
            {roles.map(({ id, title, detail, demoEmail, demoPassword, icon: Icon }) => (
              <button
                className={`role-option${selectedRole === id ? " is-active" : ""}`}
                type="button"
                key={id}
                aria-pressed={selectedRole === id}
                onClick={() => {
                  setSelectedRole(id);
                  setEmail(demoEmail);
                  setPassword(demoPassword);
                  setNotice("");
                }}
              >
                <span className="role-option-icon"><Icon size={18} /></span>
                <span className="role-option-copy"><strong>{title}</strong><small>{detail}</small></span>
                <span className="role-option-check" aria-hidden="true" />
              </button>
            ))}
          </div>
          {notice && <div className="inline-success"><ShieldCheck size={15} />{notice}</div>}
          <form onSubmit={enterDemo} className="login-form">
            <label htmlFor="email">Alamat email</label>
            <input id="email" type="email" autoComplete="email" className="form-input" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <small className="login-email-hint">Email dan sandi demo terisi otomatis sesuai peran; keduanya bisa diubah.</small>
            <label htmlFor="password">Kata sandi</label>
            <div className="password-field"><input id="password" type={showPassword ? "text" : "password"} autoComplete="off" className="form-input" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            <button type="submit" className="button button-dark button-wide">Lanjutkan sebagai {roles.find((role) => role.id === selectedRole)?.title} <ArrowRight size={15} /></button>
          </form>
          <div className="login-warning"><ShieldCheck size={15} /><span>Mode demo: kredensial tidak dikirim atau disimpan. Pilihan peran hanya untuk pratinjau—otorisasi belum aktif.</span></div>
        </div>
        <div className="login-legal">SAGARA · Sistem Analitik Geospasial untuk Arah Pariwisata Berkelanjutan</div>
      </section>
    </main>
  );
}
