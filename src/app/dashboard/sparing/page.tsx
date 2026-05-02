"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { DAERAH_INDONESIA, LEVEL_TIM_LABEL } from "@/lib/constants";

interface Tim {
  id: string; nama: string; level: string; logoUrl: string | null;
  provinsi: string | null; kabupaten: string | null;
}

export default function SparingPage() {
  const searchParams = useSearchParams();
  const defaultTimId = searchParams.get("timId") || "";
  const defaultProvinsi = searchParams.get("provinsi") || "";
  const defaultKabupaten = searchParams.get("kabupaten") || "";

  const [myTims, setMyTims] = useState<Tim[]>([]);
  const [selectedTim, setSelectedTim] = useState<string>(defaultTimId);
  const [provinsi, setProvinsi] = useState(defaultProvinsi);
  const [kabupaten, setKabupaten] = useState(defaultKabupaten);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [mySparings, setMySparings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"cari" | "aktif">("aktif");
  const [sendingRequest, setSendingRequest] = useState(false);

  const loadMySparings = useCallback(async (timId: string) => {
    if (!timId) return;
    const res = await fetch(`/api/sparing?timId=${timId}`);
    if (res.ok) setMySparings(await res.json());
  }, []);

  useEffect(() => {
    const loadMyTims = async () => {
      const res = await fetch("/api/tim");
      if (res.ok) {
        const data = await res.json();
        setMyTims(data);
        // Auto-select: pakai defaultTimId dari URL, atau pilih tim pertama
        const autoSelect = defaultTimId || (data.length > 0 ? data[0].id : "");
        if (autoSelect && !selectedTim) {
          setSelectedTim(autoSelect);
        }
      }
    };
    loadMyTims();
  }, []); // eslint-disable-line

  // Load sparing setiap kali selectedTim berubah
  useEffect(() => {
    if (selectedTim) loadMySparings(selectedTim);
  }, [selectedTim, loadMySparings]);

  // Refresh sparing aktif setiap 10 detik
  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedTim) loadMySparings(selectedTim);
    }, 10000);
    return () => clearInterval(interval);
  }, [selectedTim, loadMySparings]);

  const handleCari = async () => {
    if (!provinsi || !kabupaten) return;
    setLoading(true);
    const res = await fetch(`/api/sparing?provinsi=${provinsi}&kabupaten=${kabupaten}`);
    if (res.ok) setResults(await res.json());
    setLoading(false);
  };

  const handleTantang = async (targetSparingId: string) => {
    if (!selectedTim) { alert("Pilih tim kamu dulu!"); return; }
    setSendingRequest(true);
    const res = await fetch(`/api/sparing/${targetSparingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TERIMA", timBertahanId: selectedTim }),
    });
    setSendingRequest(false);
    if (res.ok) {
      alert("✅ Kamu menerima tantangan! Sekarang pilih lapangan bersama.");
      await loadMySparings(selectedTim);
      setActiveTab("aktif");
      setResults([]);
    } else {
      const err = await res.json();
      alert(err.error || "Gagal menerima tantangan");
    }
  };

  const handleBuatRequest = async () => {
    if (!selectedTim || !provinsi || !kabupaten) {
      alert("Pilih tim dan daerah dulu!"); return;
    }
    setSendingRequest(true);
    const res = await fetch("/api/sparing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timPenyerangId: selectedTim, provinsi, kabupaten }),
    });
    setSendingRequest(false);
    if (res.ok) {
      alert("✅ Request sparing dibuat! Tim lain bisa menemukanmu sekarang.");
      await loadMySparings(selectedTim);
      setActiveTab("aktif");
    }
  };

  const provinsiList = Object.keys(DAERAH_INDONESIA);
  const kabupatenList = provinsi ? DAERAH_INDONESIA[provinsi] || [] : [];

  const statusBadge = (status: string) => {
    const map: Record<string, {cls: string; label: string}> = {
      MENUNGGU: {cls: "badge-yellow", label: "⏳ Menunggu Lawan"},
      NEGOSIASI: {cls: "badge-blue", label: "🗳️ Pilih Lapangan"},
      DEAL: {cls: "badge-green", label: "💳 Menunggu Bayar"},
      DIKONFIRMASI: {cls: "badge-green", label: "✅ Dikonfirmasi"},
      DIBATALKAN: {cls: "badge-red", label: "❌ Dibatalkan"},
      SELESAI: {cls: "badge-gray", label: "🏁 Selesai"},
    };
    const s = map[status] || {cls: "badge-gray", label: status};
    return <span className={`badge ${s.cls}`}>{s.label}</span>;
  };

  const activeCount = mySparings.filter(s => !["DIBATALKAN","SELESAI"].includes(s.status)).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>Sparing</h1>
        <p className="text-slate-400 mt-1">Cari lawan dan kelola sparing aktif</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: "aktif", label: `🥊 Sparing Aktif`, count: mySparings.length },
          { key: "cari", label: "🔍 Cari Lawan" },
        ].map((tab) => (
          <button key={tab.key} id={`tab-${tab.key}`}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === tab.key ? "text-white" : "text-slate-400 hover:text-white"
            }`}
            style={activeTab === tab.key
              ? {background: 'linear-gradient(135deg, #00C2FF22, #7C3AED22)', border: '1px solid rgba(0,194,255,0.3)'}
              : {background: 'transparent', border: '1px solid transparent'}}>
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center"
                style={{background: 'rgba(0,194,255,0.6)'}}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Pilih Tim (selalu tampil di atas) */}
      {myTims.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-slate-400 text-sm">Tim Kamu:</span>
          {myTims.map((t) => (
            <button key={t.id} id={`select-tim-${t.id}`}
              onClick={() => setSelectedTim(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${selectedTim === t.id ? "text-white" : "text-slate-400"}`}
              style={selectedTim === t.id
                ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)', boxShadow: '0 4px 15px rgba(0,194,255,0.3)'}
                : {background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)'}}>
              ⚽ {t.nama}
            </button>
          ))}
        </div>
      )}

      {myTims.length === 0 && (
        <div className="card text-center py-10">
          <div className="text-4xl mb-3">⚽</div>
          <p className="text-slate-400 mb-3">Kamu belum punya tim!</p>
          <Link href="/dashboard/tim/buat" className="btn-primary inline-block">Buat Tim Dulu</Link>
        </div>
      )}

      {/* ===================== Tab: Aktif ===================== */}
      {activeTab === "aktif" && (
        <div className="space-y-4">
          {!selectedTim ? (
            <div className="card text-center py-10">
              <p className="text-slate-400">Pilih tim di atas untuk melihat sparing aktif</p>
            </div>
          ) : mySparings.length === 0 ? (
            <div className="card text-center py-16">
              <div className="text-5xl mb-4">🥊</div>
              <h3 className="font-bold text-xl mb-2">Belum ada sparing</h3>
              <p className="text-slate-400 mb-4">Cari lawan di tab Cari Lawan atau pasang request</p>
              <button onClick={() => setActiveTab("cari")} className="btn-primary">
                🔍 Cari Lawan Sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {mySparings.map((sp) => (
                <Link key={sp.id} href={`/dashboard/sparing/${sp.id}`} className="card-interactive block">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="font-bold truncate">{sp.timPenyerang?.nama}</span>
                        <span className="text-slate-500 text-sm">vs</span>
                        <span className="font-bold truncate">{sp.timBertahan?.nama || "Menunggu Lawan"}</span>
                      </div>
                      <div className="text-slate-400 text-sm">📍 {sp.kabupaten}, {sp.provinsi}</div>
                      {sp.sparingMatch?.lapangan && (
                        <div className="text-sm text-cyan-400 mt-1">
                          🏟️ {sp.sparingMatch.lapangan.nama} — {sp.sparingMatch.jadwal?.tanggal} {sp.sparingMatch.jadwal?.jamMulai}
                        </div>
                      )}
                    </div>
                    <div className="text-right flex flex-col items-end gap-2 flex-shrink-0">
                      {statusBadge(sp.sparingMatch?.status || sp.status)}
                      <span className="text-slate-500 text-xs">Lihat Detail →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== Tab: Cari ===================== */}
      {activeTab === "cari" && (
        <div className="space-y-6">
          <div className="card space-y-4">
            <h3 className="font-bold text-lg">🔍 Filter Daerah</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Provinsi</label>
                <select id="filter-provinsi" className="input-field" value={provinsi}
                  onChange={(e) => { setProvinsi(e.target.value); setKabupaten(""); }}>
                  <option value="">Pilih Provinsi</option>
                  {provinsiList.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">Kota / Kabupaten</label>
                <select id="filter-kabupaten" className="input-field" value={kabupaten}
                  onChange={(e) => setKabupaten(e.target.value)} disabled={!provinsi}>
                  <option value="">Pilih Kabupaten</option>
                  {kabupatenList.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button id="btn-cari-sparing" onClick={handleCari}
                disabled={!provinsi || !kabupaten || loading}
                className="btn-primary disabled:opacity-50">
                {loading ? "Mencari..." : "🔍 Cari Tim"}
              </button>
              <button id="btn-buat-request" onClick={handleBuatRequest}
                disabled={!selectedTim || !provinsi || !kabupaten || sendingRequest}
                className="btn-secondary disabled:opacity-50">
                {sendingRequest ? "..." : "📢 Pasang Request Sparing"}
              </button>
            </div>
          </div>

          {results.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-lg">Tim yang Mencari Lawan di {kabupaten}</h3>
              {results.map((req) => {
                const isMine = req.timPenyerang?.id === selectedTim;
                return (
                  <div key={req.id} className="card flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center text-2xl flex-shrink-0"
                        style={{background: 'rgba(0,194,255,0.1)', border: '1px solid rgba(0,194,255,0.2)'}}>
                        {req.timPenyerang?.logoUrl ? <img src={req.timPenyerang.logoUrl} alt="" className="w-full h-full object-cover" /> : "⚽"}
                      </div>
                      <div>
                        <div className="font-bold text-lg">{req.timPenyerang?.nama}</div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="badge badge-gray">{LEVEL_TIM_LABEL[req.timPenyerang?.level] || req.timPenyerang?.level}</span>
                          <span className="text-slate-400 text-xs">📍 {req.kabupaten}</span>
                        </div>
                        {req.pesan && <p className="text-slate-400 text-sm mt-1">{req.pesan}</p>}
                      </div>
                    </div>
                    {isMine ? (
                      <span className="badge badge-blue text-xs">Tim Kamu</span>
                    ) : (
                      <button id={`btn-tantang-${req.id}`}
                        onClick={() => handleTantang(req.id)}
                        disabled={!selectedTim || sendingRequest}
                        className="btn-primary text-sm py-2 px-4 whitespace-nowrap disabled:opacity-40">
                        🥊 Tantang!
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {results.length === 0 && provinsi && kabupaten && !loading && (
            <div className="card text-center py-12">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-bold text-xl mb-2">Tidak ada tim ditemukan</h3>
              <p className="text-slate-400 mb-4">Belum ada tim yang mencari lawan di {kabupaten}</p>
              <button onClick={handleBuatRequest}
                disabled={!selectedTim || sendingRequest}
                className="btn-primary disabled:opacity-50">
                📢 Pasang Request — Jadilah yang Pertama!
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
