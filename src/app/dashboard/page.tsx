"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/constants";

function MatchCard({ jadwal, onScoreSubmitted }: { jadwal: any; onScoreSubmitted?: () => void }) {
  const [showScoreInput, setShowScoreInput] = useState(false);
  const [skorA, setSkorA] = useState("");
  const [skorB, setSkorB] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const match = jadwal.sparingMatch;
  const timA = match?.sparingRequest?.timPenyerang;
  const timB = match?.sparingRequest?.timBertahan;
  const tanggal = new Date(jadwal.tanggal);
  const isToday = jadwal.tanggal === new Date().toISOString().split("T")[0];
  const isTomorrow = jadwal.tanggal === new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const dayLabel = isToday ? "Hari Ini" : isTomorrow ? "Besok" : tanggal.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });

  // Hitung durasi dalam jam
  const [hM, hS] = jadwal.jamMulai.split(":").map(Number);
  const [eM, eS] = jadwal.jamSelesai.split(":").map(Number);
  let dur = (eM * 60 + eS - (hM * 60 + hS));
  if (dur <= 0) dur += 24 * 60;
  const durasiJam = Math.round(dur / 60);

  const handleSelesai = async () => {
    if (!skorA || !skorB) return alert("Skor harus diisi");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/match/${match.id}/selesai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skorPenyerang: skorA, skorBertahan: skorB }),
      });
      if (res.ok) {
        setShowScoreInput(false);
        if (onScoreSubmitted) onScoreSubmitted();
      } else {
        const errorText = await res.text();
        alert(`Gagal menyimpan skor: ${errorText}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`rounded-2xl overflow-hidden transition-all ${match?.status === "SELESAI" ? "opacity-60 grayscale hover:scale-100" : "hover:scale-[1.01]"}`}
      style={{background: "linear-gradient(135deg, rgba(0,194,255,0.04), rgba(124,58,237,0.04))", border: "1px solid rgba(0,194,255,0.15)"}}>
      {/* Header */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-3"
        style={{background: "linear-gradient(135deg, rgba(0,194,255,0.1), rgba(124,58,237,0.1))"}}>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isToday ? "bg-cyan-500 text-white" : "bg-white/10 text-slate-300"}`}>
            {dayLabel}
          </span>
          <span className="text-xs text-cyan-400 font-semibold">🕐 {jadwal.jamMulai}–{jadwal.jamSelesai}</span>
          <span className="text-xs text-slate-400">{durasiJam} jam</span>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <p className="text-xs text-slate-500 mb-2">🏟️ {jadwal.lapangan?.nama}</p>
        <div className="flex items-center justify-between gap-3">
          {/* Tim A */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Link href={timA ? `/tim/${timA.id}` : "#"} className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 hover:opacity-80 transition-opacity"
              style={{background: "rgba(0,194,255,0.15)", border: "1px solid rgba(0,194,255,0.3)"}}>
              {timA?.logoUrl ? <img src={timA.logoUrl} alt="" className="w-full h-full object-cover rounded-xl" /> : "⚽"}
            </Link>
            <div className="min-w-0">
              <Link href={timA ? `/tim/${timA.id}` : "#"} className="font-bold text-sm truncate hover:text-cyan-400 transition-colors block">{timA?.nama || "Tim A"}</Link>
              <div className="text-xs text-slate-500">{timA?.level}</div>
            </div>
          </div>

          {/* VS / Score */}
          <div className="flex flex-col items-center gap-1">
            {match?.status === "SELESAI" ? (
              <div className="flex-shrink-0 px-3 py-1 rounded-lg font-black text-lg text-white"
                style={{background: "linear-gradient(135deg, rgba(0,194,255,0.3), rgba(124,58,237,0.3))", border: "1px solid rgba(255,255,255,0.2)"}}>
                {match.skorPenyerang} - {match.skorBertahan}
              </div>
            ) : (
              <div className="flex-shrink-0 px-2 py-0.5 rounded-lg font-black text-xs"
                style={{background: "linear-gradient(135deg, rgba(0,194,255,0.2), rgba(124,58,237,0.2))", border: "1px solid rgba(255,255,255,0.08)"}}>
                VS
              </div>
            )}
          </div>

          {/* Tim B */}
          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            <div className="min-w-0 text-right">
              <Link href={timB ? `/tim/${timB.id}` : "#"} className="font-bold text-sm truncate hover:text-cyan-400 transition-colors block">{timB?.nama || "Tim B"}</Link>
              <div className="text-xs text-slate-500">{timB?.level}</div>
            </div>
            <Link href={timB ? `/tim/${timB.id}` : "#"} className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 hover:opacity-80 transition-opacity"
              style={{background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)"}}>
              {timB?.logoUrl ? <img src={timB.logoUrl} alt="" className="w-full h-full object-cover rounded-xl" /> : "⚽"}
            </Link>
          </div>
        </div>

        {/* Action Button (Selesai Bertanding) */}
        {match?.status !== "SELESAI" && (
          <div className="mt-4 border-t border-white/5 pt-3">
            {!showScoreInput ? (
              <button onClick={() => setShowScoreInput(true)} className="w-full btn-secondary text-sm py-1.5">
                Selesai Bertanding
              </button>
            ) : (
              <div className="bg-slate-800/50 p-3 rounded-xl border border-white/10 flex items-center gap-3">
                <input type="number" className="input-field text-center w-16 !p-2" placeholder="Skor A" value={skorA} onChange={(e) => setSkorA(e.target.value)} />
                <span className="font-bold text-slate-400">-</span>
                <input type="number" className="input-field text-center w-16 !p-2" placeholder="Skor B" value={skorB} onChange={(e) => setSkorB(e.target.value)} />
                <button onClick={handleSelesai} disabled={submitting} className="btn-primary py-2 px-4 flex-1 text-sm">
                  {submitting ? "..." : "Simpan Skor"}
                </button>
                <button onClick={() => setShowScoreInput(false)} className="btn-secondary px-3 py-2 text-sm">Batal</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;
  const [stats, setStats] = useState({ tim: 0, lapangan: 0, sparingAktif: 0, notifBaru: 0 });
  const [adminData, setAdminData] = useState<{ stats: any; upcomingMatches: any[] } | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filterDate, setFilterDate] = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const [notifRes] = await Promise.all([fetch("/api/notifikasi")]);
        const notif = await notifRes.json();

        if (role === "TIM") {
          const timRes = await fetch("/api/tim");
          const tim = await timRes.json();
          setStats((s) => ({ ...s, tim: tim.length, notifBaru: notif.filter((n: any) => !n.dibaca).length }));
        } else if (role === "ADMIN_LAPANGAN") {
          setLoadingAdmin(true);
          const [lapRes, berandaRes] = await Promise.all([
            fetch("/api/lapangan"),
            fetch("/api/admin/beranda"),
          ]);
          const lap = await lapRes.json();
          setStats((s) => ({ ...s, lapangan: lap.length, notifBaru: notif.filter((n: any) => !n.dibaca).length }));
          if (berandaRes.ok) {
            const berandaData = await berandaRes.json();
            setAdminData(berandaData);
          }
          setLoadingAdmin(false);
        }
      } catch {}
    };
    if (session) load();
  }, [session, role, reloadKey]);

  const quickLinks = role === "TIM"
    ? [
        { href: "/dashboard/tim", icon: "⚽", label: "Tim Saya", desc: "Kelola tim & pemain", color: "#00C2FF" },
        { href: "/dashboard/sparing", icon: "🥊", label: "Cari Sparing", desc: "Temukan lawan sparring", color: "#7C3AED" },
        { href: "/dashboard/notifikasi", icon: "🔔", label: "Notifikasi", desc: "Lihat update terbaru", color: "#F59E0B" },
      ]
    : [
        { href: "/dashboard/lapangan", icon: "🏟️", label: "Lapangan Saya", desc: "Kelola jadwal & harga", color: "#00C2FF" },
        { href: "/dashboard/notifikasi", icon: "🔔", label: "Notifikasi", desc: "Lihat update terbaru", color: "#F59E0B" },
      ];

  // === ADMIN LAPANGAN VIEW ===
  if (role === "ADMIN_LAPANGAN") {
    const pendapatan = adminData?.stats?.pendapatanBulanIni ?? 0;
    const matchBulan = adminData?.stats?.matchBulanIni ?? 0;
    
    // 1. Hanya tampilkan jadwal yang memiliki sparring match
    let upcomingMatches = (adminData?.upcomingMatches ?? []).filter((m: any) => !!m.sparingMatch);
    
    // 2. Daftar tanggal unik untuk dropdown filter
    const datesWithMatches = Array.from(new Set(upcomingMatches.map((m: any) => m.tanggal))).sort() as string[];

    // 3. Filter berdasarkan tanggal
    if (filterDate !== "all") {
      upcomingMatches = upcomingMatches.filter((m: any) => m.tanggal === filterDate);
    }

    // 4. Urutkan: SELESAI di paling bawah
    upcomingMatches.sort((a: any, b: any) => {
      const aSelesai = a.sparingMatch?.status === "SELESAI" ? 1 : 0;
      const bSelesai = b.sparingMatch?.status === "SELESAI" ? 1 : 0;
      if (aSelesai !== bSelesai) return aSelesai - bSelesai;
      
      if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
      return a.jamMulai.localeCompare(b.jamMulai);
    });

    return (
      <div className="space-y-8 animate-fade-in">
        {/* Welcome */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-black text-3xl mb-1" style={{fontFamily: "Outfit, sans-serif"}}>
              Selamat Datang, {session?.user?.name?.split(" ")[0]}! 👋
            </h1>
            <p className="text-slate-400">Kelola lapangan dan pantau pertandingan hari ini</p>
          </div>
          <span className="badge badge-blue text-sm px-4 py-2">🏟️ Admin Lapangan</span>
        </div>

        {/* Upcoming Matches */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
            <h2 className="font-bold text-xl">📅 Pertandingan Mendatang</h2>
            <div className="flex items-center gap-3">
              <select 
                className="input-field !py-1.5 !px-3 text-sm min-w-[140px]" 
                value={filterDate} 
                onChange={(e) => setFilterDate(e.target.value)}
              >
                <option value="all">Semua Tanggal</option>
                {datesWithMatches.map((d: string) => (
                  <option key={d} value={d}>
                    {new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingAdmin ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card animate-pulse h-24">
                  <div className="h-3 bg-slate-700 rounded w-1/3 mb-3" />
                  <div className="h-3 bg-slate-800 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : upcomingMatches.length === 0 ? (
            <div className="card text-center py-14">
              <div className="text-5xl mb-3">🏟️</div>
              <p className="font-semibold text-lg mb-1">Belum ada pertandingan</p>
              <p className="text-slate-400 text-sm">Tidak ada jadwal sparring {filterDate !== "all" ? "pada tanggal ini" : "untuk 30 hari ke depan"}.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingMatches.map((jadwal: any) => (
                <MatchCard key={jadwal.id} jadwal={jadwal} onScoreSubmitted={() => setReloadKey(k => k + 1)} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === TIM VIEW (tidak berubah) ===
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="font-black text-3xl mb-1" style={{fontFamily: "Outfit, sans-serif"}}>
            Selamat Datang, {session?.user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-slate-400">Kelola tim futsal dan cari lawan sparing terbaik</p>
        </div>
        <div className="badge badge-blue text-sm px-4 py-2">⚽ Tim Futsal</div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-black gradient-text">{stats.tim}</div>
          <div className="text-slate-400 text-sm mt-1">Tim Saya</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-black" style={{color: "#7C3AED"}}>{stats.sparingAktif}</div>
          <div className="text-slate-400 text-sm mt-1">Sparing Aktif</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-black" style={{color: "#F59E0B"}}>{stats.notifBaru}</div>
          <div className="text-slate-400 text-sm mt-1">Notif Baru</div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="font-bold text-xl mb-4">Menu Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="card-interactive group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-transform group-hover:scale-110"
                  style={{background: `${link.color}15`, border: `1px solid ${link.color}30`}}>
                  {link.icon}
                </div>
                <div>
                  <div className="font-bold text-lg" style={{color: link.color}}>{link.label}</div>
                  <div className="text-slate-400 text-sm">{link.desc}</div>
                </div>
                <div className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors">→</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Info Banner */}
      <div className="rounded-2xl p-6"
        style={{background: "linear-gradient(135deg, rgba(0,194,255,0.08), rgba(124,58,237,0.08))", border: "1px solid rgba(0,194,255,0.15)"}}>
        <div className="flex items-center gap-4">
          <div className="text-4xl">💡</div>
          <div>
            <div className="font-bold text-lg mb-1">Cara Mulai Sparing</div>
            <div className="text-slate-400 text-sm">
              1. Buat tim di menu <strong className="text-white">Tim Saya</strong> →{" "}
              2. Isi detail & set <strong className="text-white">Status Available</strong> →{" "}
              3. Pergi ke <strong className="text-white">Cari Sparing</strong> →{" "}
              4. Pilih daerah & tantang tim lain!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
