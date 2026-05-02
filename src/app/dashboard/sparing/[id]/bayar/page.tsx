"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatRupiah } from "@/lib/constants";

export default function BayarPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [sparing, setSparing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [myTimId, setMyTimId] = useState<string>("");
  const [pembayaran, setPembayaran] = useState<any[]>([]);
  const [paying, setPaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [metode, setMetode] = useState("SIMULASI");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const loadData = async () => {
    const [sparRes, timRes] = await Promise.all([
      fetch(`/api/sparing/${id}`),
      fetch("/api/tim"),
    ]);
    if (sparRes.ok) {
      const data = await sparRes.json();
      setSparing(data);
      if (data.sparingMatch?.id) {
        const payRes = await fetch(`/api/pembayaran/${data.sparingMatch.id}`);
        if (payRes.ok) setPembayaran(await payRes.json());
      }
      // Hitung waktu tersisa
      if (data.sparingMatch?.deadlinePembayaran) {
        const deadline = new Date(data.sparingMatch.deadlinePembayaran).getTime();
        const now = Date.now();
        setTimeLeft(Math.max(0, Math.floor((deadline - now) / 1000)));
      }
    }
    if (timRes.ok) {
      const tims = await timRes.json();
      if (tims.length > 0) setMyTimId(tims[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [timeLeft]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleBayar = async () => {
    if (!myTimId || !sparing?.sparingMatch?.id) return;
    setPaying(true);
    const res = await fetch(`/api/pembayaran/${sparing.sparingMatch.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timId: myTimId, metodeBayar: metode }),
    });
    const data = await res.json();
    setPaying(false);
    if (!res.ok) {
      alert(data.error || "Gagal memproses pembayaran");
      return;
    }
    await loadData();
    if (data.semuaBayar) {
      router.push(`/dashboard/sparing/${id}?konfirmasi=true`);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">⚽</div>
    </div>
  );

  if (!sparing?.sparingMatch) return (
    <div className="text-center py-20 text-slate-400">Data pembayaran tidak ditemukan</div>
  );

  const match = sparing.sparingMatch;
  const myPembayaran = pembayaran.find((p) => p.tim?.id === myTimId);
  const sudahBayar = myPembayaran?.status === "DIBAYAR";
  const semua = pembayaran.every((p) => p.status === "DIBAYAR");

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link href={`/dashboard/sparing/${id}`} className="hover:text-white">← Kembali</Link>
      </div>

      <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>
        💳 Pembayaran Sparing
      </h1>

      {/* Timer */}
      {!semua && match.status === "MENUNGGU_PEMBAYARAN" && (
        <div className={`card text-center ${timeLeft < 120 ? "animate-pulse-glow" : ""}`}
          style={{border: timeLeft < 120 ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(0,194,255,0.2)'}}>
          <div className="text-slate-400 text-sm mb-2">Selesaikan pembayaran dalam</div>
          <div className={`font-black text-6xl tabular-nums ${timeLeft < 120 ? "text-red-400" : "text-cyan-400"}`}>
            {timeLeft > 0 ? formatTime(timeLeft) : "EXPIRED"}
          </div>
          {timeLeft <= 0 && (
            <div className="text-red-400 text-sm mt-2">⚠️ Waktu habis — booking dibatalkan otomatis</div>
          )}
        </div>
      )}

      {/* Detail Booking */}
      <div className="card space-y-3">
        <h3 className="font-bold text-lg mb-2">📋 Detail Booking</h3>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Tim</span>
          <span className="font-medium">{sparing.timPenyerang?.nama} vs {sparing.timBertahan?.nama}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Lapangan</span>
          <span className="font-medium">{match.lapangan?.nama}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Tanggal</span>
          <span className="font-medium">{match.jadwal?.tanggal}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Jam</span>
          <span className="font-medium">{match.jadwal?.jamMulai} — {match.jadwal?.jamSelesai}</span>
        </div>
        <div className="border-t border-white/5 pt-3 flex justify-between">
          <span className="text-slate-400">Total Harga</span>
          <span className="font-black text-lg gradient-text">{formatRupiah(match.totalHarga)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Bagian per Tim</span>
          <span className="font-bold text-cyan-400">{formatRupiah(Math.ceil(match.totalHarga / 2))}</span>
        </div>
      </div>

      {/* Status Pembayaran */}
      <div className="card space-y-3">
        <h3 className="font-bold text-lg mb-2">💰 Status Pembayaran</h3>
        {pembayaran.map((p) => (
          <div key={p.id} className="flex items-center justify-between p-3 rounded-xl"
            style={{background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)'}}>
            <div>
              <div className="font-medium">{p.tim?.nama}</div>
              <div className="text-slate-400 text-sm">{formatRupiah(p.jumlah)}</div>
            </div>
            <span className={`badge ${p.status === "DIBAYAR" ? "badge-green" : "badge-yellow"}`}>
              {p.status === "DIBAYAR" ? "✓ Sudah Bayar" : "⏳ Belum Bayar"}
            </span>
          </div>
        ))}
      </div>

      {/* Simulasi Bayar */}
      {!sudahBayar && timeLeft > 0 && (
        <div className="card space-y-4">
          <h3 className="font-bold text-lg">Metode Pembayaran (Simulasi)</h3>
          <div className="grid grid-cols-3 gap-3">
            {["SIMULASI", "TRANSFER", "QRIS"].map((m) => (
              <button key={m} id={`metode-${m.toLowerCase()}`}
                onClick={() => setMetode(m)}
                className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                  metode === m ? "text-white" : "text-slate-400"
                }`}
                style={metode === m
                  ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'}
                  : {background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)'}}>
                {m === "SIMULASI" ? "🎮 Simulasi" : m === "TRANSFER" ? "🏦 Transfer" : "📱 QRIS"}
              </button>
            ))}
          </div>

          {metode === "SIMULASI" && (
            <div className="p-4 rounded-xl text-sm text-cyan-400"
              style={{background: 'rgba(0,194,255,0.08)', border: '1px solid rgba(0,194,255,0.2)'}}>
              💡 Mode Simulasi: Klik tombol di bawah untuk konfirmasi pembayaran secara instan tanpa gateway nyata
            </div>
          )}

          <button id="btn-bayar-sekarang" onClick={handleBayar} disabled={paying || timeLeft <= 0}
            className="btn-success w-full text-base py-4 disabled:opacity-50">
            {paying ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Memproses...
              </span>
            ) : `✅ Bayar ${formatRupiah(Math.ceil(match.totalHarga / 2))}`}
          </button>
        </div>
      )}

      {sudahBayar && (
        <div className="card text-center py-8"
          style={{background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)'}}>
          <div className="text-5xl mb-3">✅</div>
          <h3 className="font-bold text-xl text-emerald-400 mb-2">Pembayaran Kamu Selesai!</h3>
          <p className="text-slate-400 text-sm">Menunggu tim lawan melakukan pembayaran...</p>
        </div>
      )}

      {semua && (
        <div className="card text-center py-8"
          style={{background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)'}}>
          <div className="text-5xl mb-3">🎉</div>
          <h3 className="font-bold text-2xl text-emerald-400 mb-2">Booking Dikonfirmasi!</h3>
          <p className="text-slate-300">Semua tim sudah bayar. Selamat bermain!</p>
          <Link href={`/dashboard/sparing/${id}`} className="btn-success inline-block mt-4">
            Lihat Detail Sparing
          </Link>
        </div>
      )}
    </div>
  );
}
