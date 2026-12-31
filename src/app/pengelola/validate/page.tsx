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
    <div className="manager-validation-page">
      <header className="manager-page-header manager-validation-header">
        <div>
          <p className="manager-kicker">Validasi tiket</p>
          <h1>Periksa tiket pengunjung</h1>
          <p className="manager-lead">Masukkan kode pada tiket untuk memastikan tiket dapat digunakan.</p>
        </div>
      </header>
      <div className="manager-validation-panel">
        <div className="manager-validation-icon"><TicketCheckIcon /></div>
        <form onSubmit={submit}>
          <label htmlFor="ticket-code">Kode tiket</label>
          <input
            id="ticket-code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="SGR-XXXXXXXX"
            autoComplete="off"
            required
          />
          <p className="manager-input-help">Kode dapat ditemukan di bagian bawah QR tiket.</p>
          <button className="button button-dark button-wide" type="submit">
            <Search size={16} /> Periksa tiket
          </button>
        </form>
        {result && (
          <div className={`manager-validation-result ${result.valid ? "is-valid" : "is-invalid"}`} role="status">
            {result.valid ? <CheckCircle2 size={20} /> : <ShieldAlert size={20} />}
            <span>{result.valid ? result.message : result.error}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TicketCheckIcon() {
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 9a3 3 0 0 0 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 0 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 17v2M13 11v2" />
      <path d="m17 12-3 3-2-2" />
    </svg>
  );
}
