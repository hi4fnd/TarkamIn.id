"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { formatRupiah } from "@/lib/constants";

export default function DetailSparingPage() {
  const { id } = useParams() as { id: string };
  const { data: session } = useSession();
  const [sparing, setSparing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lapanganList, setLapanganList] = useState<any[]>([]);
  const [jadwalList, setJadwalList] = useState<any[]>([]);
  const [selectedLapangan, setSelectedLapangan] = useState<string>("");
  const [selectedJadwal, setSelectedJadwal] = useState<string>("");
  const [myTimId, setMyTimId] = useState<string>("");
  const [voting, setVoting] = useState(false);
  const [dealing, setDealing] = useState(false);

  const loadSparing = useCallback(async () => {
    const res = await fetch(`/api/sparing/${id}`);
    if (res.ok) setSparing(await res.json());
    setLoading(false);
  }, [id]);

  const loadMyTim = useCallback(async () => {
    const res = await fetch("/api/tim");
    if (res.ok) {
      const tims = await res.json();
      if (tims.length > 0) setMyTimId(tims[0].id);
    }
  }, []);

  useEffect(() => {
    loadSparing();
    loadMyTim();
    const interval = setInterval(loadSparing, 5000);
    return () => clearInterval(interval);
  }, [loadSparing, loadMyTim]);

  useEffect(() => {
    if (sparing?.provinsi && sparing?.kabupaten) {
      fetch(`/api/lapangan?public=true&provinsi=${sparing.provinsi}&kabupaten=${sparing.kabupaten}`)
        .then(r => r.json())
        .then(setLapanganList);
    }
  }, [sparing]);

  useEffect(() => {
    if (selectedLapangan) {
      const today = new Date();
      const dates = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        return d.toISOString().split("T")[0];
      });
      // Ambil jadwal 14 hari ke depan
      Promise.all(dates.map(tanggal =>
        fetch(`/api/lapangan/${selectedLapangan}/jadwal?tanggal=${tanggal}`)
          .then(r => r.json())
      )).then(results => setJadwalList(results.flat()));
    }
  }, [selectedLapangan]);

  const handleVote = async (lapanganId: string) => {
    if (!myTimId) return;
    setVoting(true);
    await fetch(`/api/sparing/${id}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timId: myTimId, lapanganId }),
    });
    setVoting(false);
    await loadSparing();
  };

  const handleDeal = async () => {
    if (!selectedLapangan || !selectedJadwal) {
      alert("Pilih lapangan dan jadwal dulu!"); return;
    }
    const jadwal = jadwalList.find(j => j.id === selectedJadwal);
    if (!jadwal) return;

    // Hitung harga berdasarkan slot harga lapangan
    const lap = lapanganList.find(l => l.id === selectedLapangan);
    const hargaPerJam = lap?.slotHarga?.[0]?.harga || 0;
    const totalHarga = hargaPerJam * 1; // asumsi 1 jam, bisa diperluas

    setDealing(true);
    const res = await fetch(`/api/sparing/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "DEAL",
        lapanganId: selectedLapangan,
        jadwalId: selectedJadwal,
        totalHarga: String(totalHarga),
      }),
    });
    setDealing(false);
    if (res.ok) await loadSparing();
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">⚽</div>
    </div>
  );
  if (!sparing) return <div className="text-center text-slate-400 py-20">Sparing tidak ditemukan</div>;

  const myVote = sparing.poolingVote?.find((v: any) => v.timId === myTimId);
  const voteCount = (lapId: string) => sparing.poolingVote?.filter((v: any) => v.lapanganId === lapId).length || 0;

  const statusMap: Record<string, { label: string; color: string; badge: string }> = {
    MENUNGGU: { label: "Menunggu Lawan", color: "#F59E0B", badge: "badge-yellow" },
    NEGOSIASI: { label: "Pilih Lapangan & Jadwal", color: "#00C2FF", badge: "badge-blue" },
    DEAL: { label: "Menunggu Pembayaran", color: "#10B981", badge: "badge-green" },
    DIBATALKAN: { label: "Dibatalkan", color: "#EF4444", badge: "badge-red" },
    SELESAI: { label: "Selesai", color: "#94A3B8", badge: "badge-gray" },
  };

  const st = statusMap[sparing.status] || statusMap.MENUNGGU;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link href="/dashboard/sparing" className="hover:text-white">Sparing</Link>
        <span>/</span>
        <span className="text-white">Detail Sparing</span>
      </div>

      {/* Status Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-black text-2xl mb-2" style={{fontFamily: 'Outfit, sans-serif'}}>
              {sparing.timPenyerang?.nama} <span className="text-slate-500">vs</span> {sparing.timBertahan?.nama || "???"}
            </h1>
            <div className="text-slate-400">📍 {sparing.kabupaten}, {sparing.provinsi}</div>
          </div>
          <span className={`badge ${st.badge} text-sm px-4 py-2`}>{st.label}</span>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {["Menunggu", "Negosiasi", "Deal", "Selesai"].map((step, i) => {
            const stepOrder = ["MENUNGGU", "NEGOSIASI", "DEAL", "SELESAI"];
            const current = stepOrder.indexOf(sparing.status);
            const isActive = i <= current;
            return (
              <div key={step} className="flex items-center gap-2 flex-shrink-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isActive ? "text-white" : "text-slate-600 bg-slate-800"}`}
                  style={isActive ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'} : {}}>
                  {i + 1}
                </div>
                <span className={`text-xs font-medium ${isActive ? "text-white" : "text-slate-600"}`}>{step}</span>
                {i < 3 && <div className={`w-8 h-px ${i < current ? "bg-cyan-500" : "bg-slate-700"}`} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tim Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[sparing.timPenyerang, sparing.timBertahan].map((tim: any, i: number) => (
          <div key={i} className={`card ${!tim ? "border-dashed opacity-50" : ""}`}
            style={tim && tim.id === myTimId ? {borderColor: 'rgba(0,194,255,0.4)'} : {}}>
            {tim ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center text-2xl"
                  style={{background: 'rgba(0,194,255,0.1)'}}>
                  {tim.logoUrl ? <img src={tim.logoUrl} alt="" className="w-full h-full object-cover" /> : "⚽"}
                </div>
                <div>
                  <div className="font-bold">{tim.nama}</div>
                  <div className="text-slate-400 text-sm">{tim.pemain?.length || 0} pemain</div>
                  {tim.id === myTimId && <span className="badge badge-blue text-xs">Tim Kamu</span>}
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-4">
                <div className="text-3xl mb-2">❓</div>
                <div className="text-sm">Menunggu lawan...</div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Negosiasi: Pilih Lapangan */}
      {sparing.status === "NEGOSIASI" && (
        <div className="space-y-4">
          {/* Pooling Lapangan */}
          {lapanganList.length > 0 ? (
            <div className="card">
              <h3 className="font-bold text-xl mb-4">🗳️ Voting Lapangan</h3>
              <p className="text-slate-400 text-sm mb-4">
                Pilih lapangan mana yang kamu inginkan. Jika kedua tim memilih lapangan yang sama, otomatis deal!
              </p>
              <div className="space-y-3">
                {lapanganList.map((lap) => {
                  const votes = voteCount(lap.id);
                  const isMyVote = myVote?.lapanganId === lap.id;
                  return (
                    <div key={lap.id}
                      className={`p-4 rounded-xl transition-all cursor-pointer ${isMyVote ? "border-2" : ""}`}
                      style={{
                        background: isMyVote ? 'rgba(0,194,255,0.1)' : 'rgba(255,255,255,0.03)',
                        border: isMyVote ? '2px solid #00C2FF' : '1px solid rgba(255,255,255,0.08)',
                      }}
                      onClick={() => setSelectedLapangan(lap.id)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold">{lap.nama}</div>
                          <div className="text-slate-400 text-sm">{lap.alamat || lap.kabupaten}</div>
                          {lap.slotHarga?.[0] && (
                            <div className="text-cyan-400 text-sm mt-1">
                              💰 mulai dari {formatRupiah(Math.min(...lap.slotHarga.map((s: any) => s.harga)))}/jam
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="text-lg font-bold text-cyan-400">{votes} vote</div>
                          <button id={`btn-vote-${lap.id}`}
                            onClick={(e) => { e.stopPropagation(); handleVote(lap.id); }}
                            disabled={voting}
                            className={`text-sm px-3 py-1 rounded-lg transition-all ${isMyVote ? "btn-primary" : "btn-secondary"}`}>
                            {isMyVote ? "✓ Dipilih" : "Pilih"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="card text-center py-8">
              <div className="text-4xl mb-3">🏟️</div>
              <p className="text-slate-400">Tidak ada lapangan di {sparing.kabupaten}</p>
              <p className="text-slate-500 text-sm mt-1">Admin lapangan di daerah ini belum mendaftar</p>
            </div>
          )}

          {/* Pilih Jadwal */}
          {selectedLapangan && (
            <div className="card">
              <h3 className="font-bold text-xl mb-4">📅 Pilih Slot Jadwal</h3>
              <p className="text-slate-400 text-sm mb-4">Pilih slot waktu yang tersedia seperti memilih kursi kereta</p>
              {jadwalList.filter(j => j.status === "AVAILABLE").length === 0 ? (
                <div className="text-center text-slate-400 py-8">Tidak ada slot tersedia di lapangan ini</div>
              ) : (
                <div className="space-y-3">
                  {/* Group by tanggal */}
                  {Array.from(new Set(jadwalList.map((j: any) => j.tanggal))).map(tanggal => {
                    const slots = jadwalList.filter(j => j.tanggal === tanggal);
                    return (
                      <div key={tanggal as string}>
                        <div className="text-sm font-semibold text-slate-400 mb-2">
                          📅 {new Date(tanggal as string).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
                        </div>
                        <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                          {slots.map((slot: any) => (
                            <button key={slot.id} id={`slot-${slot.id}`}
                              onClick={() => setSelectedJadwal(slot.id)}
                              disabled={slot.status !== "AVAILABLE"}
                              className={selectedJadwal === slot.id ? "slot-selected" : slot.status === "AVAILABLE" ? "slot-available" : slot.status === "BOOKED" ? "slot-booked" : "slot-blocked"}>
                              {slot.jamMulai}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedJadwal && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-400">Slot Terpilih</div>
                      {(() => {
                        const j = jadwalList.find(j => j.id === selectedJadwal);
                        const lap = lapanganList.find(l => l.id === selectedLapangan);
                        const harga = lap?.slotHarga?.[0]?.harga || 0;
                        return j && (
                          <div>
                            <div className="font-bold">{j.tanggal} — {j.jamMulai} s/d {j.jamSelesai}</div>
                            <div className="text-cyan-400">{formatRupiah(harga)} / tim ({formatRupiah(harga / 2)} per tim)</div>
                          </div>
                        );
                      })()}
                    </div>
                    <button id="btn-deal" onClick={handleDeal} disabled={dealing}
                      className="btn-success disabled:opacity-50">
                      {dealing ? "..." : "✅ Deal & Lanjut Bayar"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Status DEAL: Pembayaran */}
      {sparing.status === "DEAL" && sparing.sparingMatch && (
        <div className="card">
          <h3 className="font-bold text-xl mb-4">💳 Status Pembayaran</h3>
          <div className="space-y-3 mb-4">
            {sparing.sparingMatch.pembayaran?.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl"
                style={{background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)'}}>
                <span className="font-medium">{p.tim?.nama}</span>
                <div className="flex items-center gap-2">
                  <span>{formatRupiah(p.jumlah)}</span>
                  <span className={`badge ${p.status === "DIBAYAR" ? "badge-green" : "badge-yellow"}`}>
                    {p.status === "DIBAYAR" ? "✓ Dibayar" : "Menunggu"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Link href={`/dashboard/sparing/${id}/bayar`} className="btn-primary block text-center">
            💳 Bayar Sekarang
          </Link>
        </div>
      )}

      {/* Konfirmasi */}
      {sparing.sparingMatch?.status === "DIKONFIRMASI" && (
        <div className="rounded-2xl p-6" style={{background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)'}}>
          <div className="text-center">
            <div className="text-5xl mb-3">🎉</div>
            <h3 className="font-black text-2xl mb-2 text-emerald-400">Sparing Dikonfirmasi!</h3>
            <p className="text-slate-300">
              {sparing.sparingMatch.lapangan?.nama} — {sparing.sparingMatch.jadwal?.tanggal} {sparing.sparingMatch.jadwal?.jamMulai}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
