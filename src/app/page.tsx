"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Compass, MapPinned, Sparkles } from "lucide-react";
import welcomePhoto from "../../public/jatiluwih-welcome.jpg";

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
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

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
          <div className="welcome-transition">Pilih peran pada halaman berikutnya untuk melanjutkan.</div>
        </div>

        <div className="welcome-footnote"><MapPinned size={15} /> Sistem analitik pariwisata berkelanjutan</div>
      </section>

      <section className="welcome-image" aria-label="Pemandangan sawah berteras di Jatiluwih">
        <Image
          src={welcomePhoto}
          alt="Sawah berteras dan perbukitan di Jatiluwih, Tabanan"
          fill
          preload
          sizes="100vw"
          className="welcome-photo"
        />
        <div className="welcome-image-shade" />
        <div className="welcome-photo-caption">
          <span className="photo-caption-mark"><MapPinned size={17} /></span>
          <span><strong>Jatiluwih, Tabanan</strong><small>Lanskap subak, warisan Bali.</small></span>
        </div>
      </section>
      <div className="photo-credit">
        <a href="https://commons.wikimedia.org/wiki/File:Jatiluwih_rice_terraces.jpg" target="_blank" rel="noreferrer">
          Foto: Imacim / Wikimedia Commons
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="license noreferrer">
          CC BY-SA 4.0
        </a>
      </div>
    </main>
  );
}
