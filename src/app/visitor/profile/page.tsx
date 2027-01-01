import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { RewardsPanel } from "@/components/rewards-panel";

export const instant = false;

export default async function VisitorProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div>
      <div className="visitor-section-heading">
        <div><span className="eyebrow">AKUN PENGUNJUNG</span><h1>Profil saya</h1></div>
      </div>
      <section className="checkout-panel" style={{ position: "static", maxWidth: 620 }}>
        <div className="avatar" style={{ width: 56, height: 56, fontSize: 18 }}><UserRound size={22} /></div>
        <h2 style={{ marginTop: 16 }}>{session.name}</h2>
        <p>{session.email}</p>
        <div className="status-badge status-aktif">Pengunjung aktif</div>
      </section>
      <RewardsPanel />
    </div>
  );
}
