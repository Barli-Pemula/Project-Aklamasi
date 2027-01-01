"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, RefreshCw, TicketCheck } from "lucide-react";
import type { TransactionRecord } from "@/lib/transaction-store";

export function VisitorTransactions() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/transactions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Riwayat transaksi belum dapat dimuat.");
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Riwayat transaksi belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/transactions", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Riwayat transaksi belum dapat dimuat.");
        if (active) setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Riwayat transaksi belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="visitor-ticket-history" id="my-tickets" aria-labelledby="visitor-ticket-history-title">
      <div className="visitor-section-heading">
        <div><span className="travel-eyebrow">RIWAYAT PEMESANAN</span><h2 id="visitor-ticket-history-title">Tiket & transaksi saya</h2></div>
        <button className="button button-outline" type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={15} /> Muat ulang</button>
      </div>
      {error && <div className="visitor-event-error" role="alert">{error}</div>}
      {loading ? <p className="visitor-events-loading" role="status">Memuat tiket dan status pembayaran…</p> : transactions.length === 0 ? (
        <div className="empty-state"><TicketCheck size={28} /><h3>Belum ada transaksi</h3><p>Tiket yang sudah dipesan akan muncul di sini.</p></div>
      ) : (
        <div className="transaction-list">
          {transactions.map((transaction) => (
            <article className="transaction-card" key={transaction.id}>
              <div>
                <span className={`status-badge status-${transaction.payment_status}`}>{transaction.payment_status}</span>
                <h3>{transaction.destination_name}</h3>
                <p>{transaction.quantity} tiket · kunjungan {transaction.visit_date}</p>
                <small>Order {transaction.order_id}</small>
              </div>
              <div className="transaction-amount"><span>Total</span><strong>Rp {transaction.total.toLocaleString("id-ID")}</strong></div>
              {transaction.payment_status === "menunggu" && transaction.snap_redirect_url && (
                <a className="button button-dark" href={transaction.snap_redirect_url} target="_blank" rel="noreferrer">Bayar <ExternalLink size={14} /></a>
              )}
              {transaction.payment_status === "berhasil" && transaction.digital_tickets?.map((ticket) => (
                <div key={ticket.id}>
                  <Image src={`/api/tickets/${encodeURIComponent(ticket.ticket_code)}/qr`} alt={`QR tiket ${ticket.ticket_code}`} width={128} height={128} unoptimized />
                  <button className="button button-outline" type="button" onClick={() => window.print()}>
                    <Download size={14} /> Bukti {ticket.ticket_code}
                  </button>
                </div>
              ))}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
