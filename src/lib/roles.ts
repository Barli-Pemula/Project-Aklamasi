export type UserRole = "pemerintah" | "pengelola_komunitas" | "pengunjung";

export const roleLabels: Record<UserRole, string> = {
  pemerintah: "Pemerintah",
  pengelola_komunitas: "Pengelola (Komunitas)",
  pengunjung: "Pengunjung",
};

export function normalizeRole(role: string | null | undefined): UserRole {
  if (role === "pengunjung") return "pengunjung";
  if (role === "pemerintah") return "pemerintah";
  if (role === "pengelola_komunitas" || role === "pengelola" || role === "komunitas") return "pengelola_komunitas";
  return "pengunjung";
}
