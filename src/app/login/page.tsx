"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { SagaraLogo } from "@/components/sagara-logo";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  HandHeart,
  ShieldCheck,
} from "lucide-react";
import welcomePhoto from "../../../public/balinese-welcome.webp";

const roles = [
  {
    id: "pemerintah",
    title: "Pemerintah",
    detail: "Monitoring dan pengelolaan tata kelola pariwisata",
    demoEmail: "pemerintah@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: ShieldCheck,
  },
  {
    id: "pengelola_komunitas",
    title: "Pengelola (Komunitas)",
    detail: "Kelola kegiatan dan destinasi komunitas",
    demoEmail: "komunitas@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: HandHeart,
  },
  {
    id: "pengunjung",
    title: "Pengunjung",
    detail: "Eksplorasi destinasi dan pembelian tiket",
    demoEmail: "pengunjung@sagara.example",
    demoPassword: "SagaraDemo2026!",
    icon: Compass,
  },
] as const;

type DemoRole = (typeof roles)[number]["id"];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registrationMode, setRegistrationMode] = useState(false);
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<DemoRole>("pengunjung");
  const [email, setEmail] = useState<string>(roles[0].demoEmail);
  const [password, setPassword] = useState<string>(roles[0].demoPassword);

  async function enterDemo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const roleTitle = roles.find((role) => role.id === selectedRole)?.title;
    setSubmitting(true);
    setNoticeIsError(false);
    try {
      if (registrationMode) {
        setNotice("Mendaftarkan akun...");
        const registerResponse = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role: selectedRole }),
          signal: AbortSignal.timeout(15000),
        });
        const registerData = await registerResponse.json().catch(() => null);
        if (!registerResponse.ok || !registerData) {
          setNotice(registerData?.error || "Registrasi gagal. Silakan coba lagi.");
          setNoticeIsError(true);
          return;
        }
        setNotice(registerData.pending
          ? "Pendaftaran Pengelola (Komunitas) dikirim dan menunggu verifikasi."
          : "Registrasi berhasil. Silakan masuk.");
        setRegistrationMode(false);
        return;
      }

      setNotice("Memverifikasi akun...");
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: selectedRole }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.user) {
        setNotice(data?.error || "Login gagal. Silakan coba lagi.");
        setNoticeIsError(true);
        return;
      }
      setNotice(`Membuka ruang kerja sebagai ${roleTitle}.`);
      if (selectedRole === "pengunjung") router.push("/visitor");
      if (selectedRole === "pengelola_komunitas") router.push("/pengelola");
      if (selectedRole === "pemerintah") router.push("/dashboard");
    } catch {
      setNotice("Server tidak merespons. Periksa koneksi lalu coba lagi.");
      setNoticeIsError(true);
    } finally {
      setSubmitting(false);
    }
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
        <Link href="/" className="brand-lockup public-brand" aria-label="Beranda SAGARA">
          <SagaraLogo className="sagara-logo-login" />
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
          <h2>{registrationMode ? "Daftar akun baru." : "Selamat datang kembali."}</h2>
          <p>{registrationMode ? "Pilih peran dan lengkapi data akun." : "Pilih peran untuk melihat ruang kerja SAGARA."}</p>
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
          {notice && <div className={noticeIsError ? "inline-error" : "inline-success"} role={noticeIsError ? "alert" : "status"}><ShieldCheck size={15} />{notice}</div>}
          <form onSubmit={enterDemo} className="login-form">
            {registrationMode && (
              <>
                <label htmlFor="name">Nama lengkap</label>
                <input id="name" type="text" autoComplete="name" className="form-input" value={name} onChange={(event) => setName(event.target.value)} required />
              </>
            )}
            <label htmlFor="email">Alamat email</label>
            <input id="email" type="email" autoComplete="email" className="form-input" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <small className="login-email-hint">Email dan sandi demo terisi otomatis sesuai peran; keduanya bisa diubah.</small>
            <label htmlFor="password">Kata sandi</label>
            <div className="password-field"><input id="password" type={showPassword ? "text" : "password"} autoComplete="off" className="form-input" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            <button type="submit" className="button button-dark button-wide" disabled={submitting}>{submitting ? (registrationMode ? "Mendaftarkan..." : "Memverifikasi...") : registrationMode ? "Daftar" : "Lanjutkan"} sebagai {roles.find((role) => role.id === selectedRole)?.title} {!submitting && <ArrowRight size={15} />}</button>
            <button type="button" className="text-link button-as-link" onClick={() => { setRegistrationMode((value) => !value); setNotice(""); }}>
              {registrationMode ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
            </button>
          </form>
          <div className="login-warning"><ShieldCheck size={15} /><span>Akses dibatasi berdasarkan role. Saat Supabase belum dikonfigurasi, login dan data transaksi menggunakan mode demonstrasi lokal.</span></div>
        </div>
        <div className="login-legal">SAGARA · Sistem Analitik Geospasial untuk Arah Pariwisata Berkelanjutan</div>
      </section>
    </main>
  );
}
