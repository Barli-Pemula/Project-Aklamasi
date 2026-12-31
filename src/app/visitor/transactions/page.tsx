"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, ExternalLink, RefreshCw, TicketCheck } from "lucide-react";
import type { TransactionRecord } from "@/lib/transaction-store";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await fetch("/api/transactions");
    const data = await response.json();
    setTransactions(response.ok ? data.transactions : []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/transactions")
      .then((response) => response.json())
      .then((data) => {
        if (active) {
          setTransactions(data.transactions || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div>
      <div className="visitor-section-heading">
        <div><span className="eyebrow">RIWAYAT PEMBELIAN</span><h1>Transaksi dan tiket digital</h1></div>
        <button className="button button-outline" type="button" onClick={load}><RefreshCw size={15} /> Muat ulang</button>
      </div>
      {loading ? <p>Memuat transaksi...</p> : transactions.length === 0 ? (
        <div className="empty-state"><TicketCheck size={28} /><h2>Belum ada transaksi</h2><p>Tiket yang sudah dibayar akan tampil di halaman ini.</p></div>
      ) : (
        <div className="transaction-list">
          {transactions.map((transaction) => (
            <article className="transaction-card" key={transaction.id}>
              <div>
                <span className={`status-badge status-${transaction.payment_status}`}>{transaction.payment_status}</span>
                <h2>{transaction.destination_name}</h2>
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
    </div>
  );
}
