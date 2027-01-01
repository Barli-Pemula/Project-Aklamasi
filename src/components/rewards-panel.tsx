"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Gift, Sparkles } from "lucide-react";

type RewardLedgerEntry = {
  id: string;
  amount: number;
  entry_type: string;
  description: string;
  created_at: string;
};

type RewardsData = {
  balance: number;
  reserved: number;
  lifetimePoints: number;
  ledger: RewardLedgerEntry[];
};

const membershipLevels = [
  { name: "Penjelajah", minimum: 0 },
  { name: "Petualang", minimum: 500 },
  { name: "Penjelajah Utama", minimum: 2000 },
];

export function RewardsPanel() {
  const [data, setData] = useState<RewardsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/visitor/rewards", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Poin reward belum dapat dimuat.");
        return result as RewardsData;
      })
      .then((result) => { if (active) setData(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Poin reward belum dapat dimuat."); });
    return () => { active = false; };
  }, []);

  if (error) return <section className="rewards-panel"><h2>Poin & reward</h2><p role="status">{error}</p></section>;
  if (!data) return <section className="rewards-panel"><h2>Poin & reward</h2><p>Memuat saldo dan riwayat poin…</p></section>;

  const levelIndex = membershipLevels.reduce((current, level, index) =>
    data.lifetimePoints >= level.minimum ? index : current, 0);
  const currentLevel = membershipLevels[levelIndex];
  const nextLevel = membershipLevels[levelIndex + 1];
  const progress = nextLevel
    ? Math.min(100, ((data.lifetimePoints - currentLevel.minimum) / (nextLevel.minimum - currentLevel.minimum)) * 100)
    : 100;

  return (
    <section className="rewards-panel">
      <div className="rewards-panel-heading"><div><span className="travel-eyebrow">LOYALTY PROGRAM</span><h2>Poin & reward</h2></div><span className="rewards-level"><Sparkles size={15} /> {currentLevel.name}</span></div>
      <div className="rewards-balance-row"><div><small>Saldo tersedia</small><strong>{Math.max(0, data.balance - data.reserved).toLocaleString("id-ID")} <span>poin</span></strong></div><div><small>Total poin terkumpul</small><b>{data.lifetimePoints.toLocaleString("id-ID")}</b></div></div>
      <div className="rewards-progress"><span style={{ width: `${progress}%` }} /></div>
      <p className="rewards-next-level">{nextLevel ? `${(nextLevel.minimum - data.lifetimePoints).toLocaleString("id-ID")} poin lagi menuju ${nextLevel.name}.` : "Kamu sudah mencapai level tertinggi."}</p>
      <div className="rewards-panel-footer"><Gift size={17} /><span>Poin diperoleh dari transaksi tiket dan kunjungan terverifikasi. Gunakan poin saat checkout.</span></div>
      <div className="rewards-ledger-heading"><strong>Riwayat poin</strong><span>{data.ledger.length} aktivitas terakhir</span></div>
      {data.ledger.length ? (
        <div className="rewards-ledger">
          {data.ledger.slice(0, 12).map((entry) => (
            <div className="rewards-ledger-item" key={entry.id}>
              <span className={entry.amount > 0 ? "rewards-ledger-icon is-earned" : "rewards-ledger-icon"}>{entry.amount > 0 ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span>
              <div><strong>{entry.description}</strong><small>{new Date(entry.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}</small></div>
              <b className={entry.amount > 0 ? "is-earned" : ""}>{entry.amount > 0 ? "+" : ""}{entry.amount.toLocaleString("id-ID")}</b>
            </div>
          ))}
        </div>
      ) : <p className="rewards-empty">Belum ada aktivitas. Poin dari pembayaran dan kunjungan yang tervalidasi akan tercatat di sini.</p>}
    </section>
  );
}
