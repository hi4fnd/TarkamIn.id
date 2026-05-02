"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Notifikasi {
  id: string; judul: string; pesan: string; tipe: string;
  linkUrl: string | null; dibaca: boolean; createdAt: string;
}

export default function NotifikasiPage() {
  const [notifs, setNotifs] = useState<Notifikasi[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotif = async () => {
    const res = await fetch("/api/notifikasi");
    if (res.ok) setNotifs(await res.json());
    setLoading(false);
  };

  const markAllRead = async () => {
    await fetch("/api/notifikasi", { method: "PATCH" });
    await loadNotif();
  };

  useEffect(() => { loadNotif(); }, []);

  const tipeIcon: Record<string, string> = {
    SPARING_REQUEST: "🥊", SPARING_DEAL: "🎉", PAYMENT: "💳",
    BOOKING_CONFIRMED: "✅", default: "🔔",
  };

  const unreadCount = notifs.filter((n) => !n.dibaca).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>Notifikasi</h1>
          {unreadCount > 0 && (
            <p className="text-slate-400 mt-1">{unreadCount} notifikasi belum dibaca</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button id="btn-mark-all-read" onClick={markAllRead} className="btn-secondary text-sm py-2 px-4">
            ✓ Tandai Semua Dibaca
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-20">
              <div className="h-4 bg-slate-700 rounded w-1/3 mb-2" />
              <div className="h-3 bg-slate-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <div className="card text-center py-20">
          <div className="text-6xl mb-4">🔔</div>
          <h3 className="font-bold text-xl mb-2">Belum ada notifikasi</h3>
          <p className="text-slate-400">Notifikasi akan muncul saat ada aktivitas baru</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((notif) => {
            const content = (
              <div className={`card transition-all ${!notif.dibaca ? "border-l-2" : ""}`}
                style={!notif.dibaca ? {borderLeftColor: '#00C2FF'} : {}}>
                <div className="flex items-start gap-4">
                  <div className="text-2xl flex-shrink-0 mt-0.5">
                    {tipeIcon[notif.tipe] || tipeIcon.default}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`font-bold ${!notif.dibaca ? "text-white" : "text-slate-300"}`}>
                        {notif.judul}
                      </h3>
                      {!notif.dibaca && <span className="w-2 h-2 rounded-full bg-cyan-400 flex-shrink-0" />}
                    </div>
                    <p className="text-slate-400 text-sm mt-1">{notif.pesan}</p>
                    <div className="text-slate-500 text-xs mt-2">
                      {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );

            return notif.linkUrl ? (
              <Link key={notif.id} href={notif.linkUrl} onClick={loadNotif}>
                {content}
              </Link>
            ) : (
              <div key={notif.id}>{content}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
