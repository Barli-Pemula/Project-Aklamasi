"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Compass, MapPinned, Sparkles } from "lucide-react";
import welcomePhoto from "../../public/balinese-welcome.webp";

export default function Home() {
  const router = useRouter();
  const [isLeaving, setIsLeaving] = useState(false);
  const transitionStarted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openLogin = useCallback(() => {
    if (transitionStarted.current) return;
    transitionStarted.current = true;
    setIsLeaving(true);
    timer.current = setTimeout(() => router.replace("/login"), 420);
  }, [router]);

  useEffect(() => {
    timer.current = setTimeout(openLogin, 3400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [openLogin]);

  return (
    <main className={`welcome-screen${isLeaving ? " is-leaving" : ""}`}>
      <section className="welcome-copy">
        <Link className="welcome-brand" href="/" aria-label="SAGARA">
          <span className="welcome-brand-mark"><Compass size={23} strokeWidth={1.7} /></span>
          <span><strong>SAGARA</strong><small>PARIWISATA · BALI</small></span>
        </Link>

        <div className="welcome-message">
          <span className="welcome-kicker"><Sparkles size={14} /> SALAM HANGAT DARI BALI</span>
          <h1>Welcome to <em>SAGARA.</em></h1>
          <p>Ruang untuk membaca Bali dengan lebih utuh—dan merawat masa depan pariwisatanya bersama.</p>
          <button className="welcome-enter" onClick={openLogin}>
            Masuk ke SAGARA <ArrowRight size={17} />
          </button>
          <div className="welcome-transition"><span /> Membuka ruang kerja Anda</div>
        </div>

        <div className="welcome-footnote"><MapPinned size={15} /> Sistem analitik pariwisata berkelanjutan</div>
      </section>

      <section className="welcome-image" aria-label="Sambutan budaya dari Bali">
        <Image
          src={welcomePhoto}
          alt="Warga Bali mengenakan busana tradisional dalam upacara budaya"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 62vw"
          className="welcome-photo"
        />
        <div className="welcome-image-shade" />
        <div className="welcome-photo-caption">
          <span className="photo-caption-mark"><Compass size={18} /></span>
          <span><strong>Salam hangat dari Bali</strong><small>Satu pulau, banyak cerita, tujuan yang sama.</small></span>
        </div>
      </section>
      <a
        className="photo-credit"
        href="https://www.pexels.com/es-es/foto/ceremonia-tradicional-balinesa-con-gente-41632759/"
        target="_blank"
        rel="noreferrer"
      >
        Foto: Pragyan Bezbaruah / Pexels
      </a>
    </main>
  );
}
