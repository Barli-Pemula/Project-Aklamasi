"use client";

import { useEffect, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function decodeApplicationServerKey(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = window.atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

export function PwaRegister() {
  const [eligible, setEligible] = useState(false);
  const [notificationsAvailable, setNotificationsAvailable] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    fetch("/api/visitor/pwa-access", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return { eligible: false, notificationsAvailable: false };
        const data: unknown = await response.json();
        return typeof data === "object" && data !== null && "eligible" in data
          ? {
            eligible: data.eligible === true,
            notificationsAvailable: "notificationsAvailable" in data && data.notificationsAvailable === true,
          }
          : { eligible: false, notificationsAvailable: false };
      })
      .then(async (access) => {
        if (!active) return;
        setEligible(access.eligible);
        setNotificationsAvailable(access.notificationsAvailable);
        if (access.eligible && "serviceWorker" in navigator) {
          const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/visitor/" });
          setNotificationsEnabled(Boolean(await registration.pushManager.getSubscription()));
        } else if ("serviceWorker" in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations
            .filter((registration) => registration.active?.scriptURL === `${window.location.origin}/sw.js`)
            .map((registration) => registration.unregister()));
        }
      })
      .catch(() => {
        if (active) setEligible(false);
      });

    return () => {
      active = false;
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setInstallPrompt(null);
    } catch {
      setNotice("Instalasi aplikasi belum dapat dimulai di browser ini.");
    }
  }

  async function enableNotifications() {
    if (!eligible || !notificationsAvailable || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setNotice(permission === "denied" ? "Izin notifikasi ditolak oleh browser." : "Aktifkan izin notifikasi untuk menerima agenda wisata.");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const applicationServerKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!applicationServerKey) {
        setNotice("Notifikasi event belum dikonfigurasi.");
        return;
      }
      const subscription = await registration.pushManager.getSubscription()
        ?? await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeApplicationServerKey(applicationServerKey),
        });
      const response = await fetch("/api/visitor/pwa-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Notifikasi belum dapat diaktifkan.");
      setNotificationsEnabled(true);
      setNotice("Notifikasi event wisata berhasil diaktifkan.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Notifikasi belum dapat diaktifkan.");
    }
  }

  if (!eligible) return null;
  return (
    <div className="wisman-pwa-status" role="status">
      <ShieldCheck size={15} />
      <span>{installed ? "SAGARA siap dibuka dari perangkat ini." : "Akses perjalanan WISMAN aktif."}</span>
      {installPrompt && !installed && (
        <button type="button" onClick={install}><Download size={14} /> Instal aplikasi</button>
      )}
      {notificationsAvailable && !notificationsEnabled && (
        <button type="button" onClick={enableNotifications}>Aktifkan notifikasi event</button>
      )}
      {notificationsEnabled && <span>Notifikasi event aktif</span>}
      {notice && <span>{notice}</span>}
    </div>
  );
}
