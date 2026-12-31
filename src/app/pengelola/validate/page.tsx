"use client";

import { useState } from "react";
import { CheckCircle2, Search, ShieldAlert } from "lucide-react";

export default function ValidateTicketPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ valid?: boolean; message?: string; error?: string } | null>(null);


  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/tickets/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await response.json();
    setResult(data);
  }

  return (
    <main className="visitor-main">
      <div className="checkout-panel" style={{ maxWidth: 620, margin: "40px auto", position: "static" }}>
        <span className="eyebrow">VALIDASI QR CODE / KODE TIKET</span>
        <h1 style={{ marginTop: 8 }}>Periksa tiket pengunjung</h1>
        <form onSubmit={submit}>
          <label>Kode tiket
            <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="SGR-XXXXXXXX" required />
          </label>
          <button className="button button-dark button-wide" style={{ marginTop: 16 }} type="submit"><Search size={16} /> Validasi tiket</button>
        </form>
        {result && (
          <div className={`inline-success${result.valid ? "" : " inline-error"}`} role="status" style={{ marginTop: 16 }}>
            {result.valid ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
            {result.valid ? result.message : result.error}
          </div>
        )}
      </div>
    </main>
  );
}
