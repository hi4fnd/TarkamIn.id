"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { JENIS_RUMPUT_LABEL, DAERAH_INDONESIA, formatRupiah, JAM_TERSEDIA } from "@/lib/constants";

function LapanganContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "jadwal";
  const router = useRouter();

  // Admin's single lapangan
  const [lapanganId, setLapanganId] = useState<string | null>(null);
  
  const [lapangan, setLapangan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<any>({});
  const [jadwal, setJadwal] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [hargaList, setHargaList] = useState<any[]>([]);
  const [hargaForm, setHargaForm] = useState({ label: "", jamMulai: "04:00", jamSelesai: "18:00", harga: "" });
  const [savingJadwal, setSavingJadwal] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);
  const [loadingWallet, setLoadingWallet] = useState(false);

  const loadInitial = useCallback(async () => {
    try {
      const resList = await fetch("/api/lapangan");
      if (resList.ok) {
        const list = await resList.json();
        if (list.length > 0) {
          setLapanganId(list[0].id);
        }
      }
    } catch {}
    setLoading(false);
  }, []);

  const loadLapangan = useCallback(async () => {
    if (!lapanganId) return;
    try {
      const res = await fetch(`/api/lapangan/${lapanganId}`);
      if (res.ok) {
        const data = await res.json();
        setLapangan(data);
        setForm({
          nama: data.nama, deskripsi: data.deskripsi || "", alamat: data.alamat || "",
          provinsi: data.provinsi, kabupaten: data.kabupaten,
          jenisRumput: data.jenisRumput, kapasitas: data.kapasitas || "", fasilitas: data.fasilitas || "",
        });
      }
    } catch {}
  }, [lapanganId]);

  const loadJadwal = useCallback(async () => {
    if (!lapanganId) return;
    try {
      const res = await fetch(`/api/lapangan/${lapanganId}/jadwal?tanggal=${selectedDate}`);
      if (res.ok) setJadwal(await res.json());
    } catch {}
  }, [lapanganId, selectedDate]);

  const loadHarga = useCallback(async () => {
    if (!lapanganId) return;
    try {
      const res = await fetch(`/api/lapangan/${lapanganId}/harga`);
      if (res.ok) setHargaList(await res.json());
    } catch {}
  }, [lapanganId]);

  const loadWallet = useCallback(async () => {
    if (!lapanganId) return;
    setLoadingWallet(true);
    try {
      const res = await fetch(`/api/admin/wallet?lapanganId=${lapanganId}`);
      if (res.ok) setWalletData(await res.json());
    } catch {}
    setLoadingWallet(false);
  }, [lapanganId]);

  useEffect(() => { loadInitial(); }, [loadInitial]);

  useEffect(() => { if (lapanganId) { loadLapangan(); loadHarga(); } }, [lapanganId, loadLapangan, loadHarga]);
  useEffect(() => { if (lapanganId) loadJadwal(); }, [lapanganId, loadJadwal]);
  useEffect(() => { if (lapanganId && activeTab === "dompet") loadWallet(); }, [lapanganId, activeTab, loadWallet]);

  const handleSave = async () => {
    try {
      const res = await fetch(`/api/lapangan/${lapanganId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { await loadLapangan(); setEditMode(false); }
    } catch {}
  };

  const handleSlotClick = async (jam: string, currentStatus?: string) => {
    if (currentStatus === "BOOKED") return;
    setSavingJadwal(true);
    try {
      const jamIdx = JAM_TERSEDIA.indexOf(jam);
      const jamSelesai = JAM_TERSEDIA[jamIdx + 1] || "04:00";

      if (!currentStatus) {
        await fetch(`/api/lapangan/${lapanganId}/jadwal`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tanggal: selectedDate, jamMulai: jam, jamSelesai, status: "AVAILABLE" }),
        });
      } else {
        const newStatus = currentStatus === "AVAILABLE" ? "BLOCKED" : "AVAILABLE";
        const existing = jadwal.find((j) => j.jamMulai === jam);
        if (existing) {
          await fetch(`/api/lapangan/${lapanganId}/jadwal`, {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jadwalId: existing.id, status: newStatus }),
          });
        }
      }
      await loadJadwal();
    } catch {}
    setSavingJadwal(false);
  };

  const handleTambahHarga = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/lapangan/${lapanganId}/harga`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hargaForm),
      });
      if (res.ok) { await loadHarga(); setHargaForm({ label: "", jamMulai: "04:00", jamSelesai: "18:00", harga: "" }); }
    } catch {}
  };

  const handleHapusHarga = async (hargaId: string) => {
    try {
      await fetch(`/api/lapangan/${lapanganId}/harga?hargaId=${hargaId}`, { method: "DELETE" });
      await loadHarga();
    } catch {}
  };

  const handleHapusFoto = async (fotoId: string) => {
    try {
      await fetch(`/api/lapangan/${lapanganId}/foto?fotoId=${fotoId}`, { method: "DELETE" });
      await loadLapangan();
    } catch {}
  };

  const handleHapusJadwal = async (jadwalId: string) => {
    try {
      await fetch(`/api/lapangan/${lapanganId}/jadwal?jadwalId=${jadwalId}`, { method: "DELETE" });
      await loadJadwal();
    } catch {}
  };

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "lapangan");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const { url } = await res.json();
        await fetch(`/api/lapangan/${lapanganId}/foto`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        await loadLapangan();
      }
    } catch {}
    setUploadingFoto(false);
  };

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0];
  });

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">🏟️</div>
    </div>
  );

  // Jika admin belum punya lapangan sama sekali
  if (!lapanganId) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>Lapangan Saya</h1>
        <div className="card text-center py-20">
          <div className="text-6xl mb-4">🏟️</div>
          <h3 className="font-bold text-xl mb-2">Belum ada lapangan</h3>
          <p className="text-slate-400 mb-6">Daftarkan lapangan pertama kamu agar tim bisa booking</p>
          <Link href="/dashboard/lapangan/daftarkan" className="btn-primary inline-block">
            Daftarkan Lapangan Sekarang
          </Link>
        </div>
      </div>
    );
  }

  if (!lapangan) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">🏟️</div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {activeTab === "detail" && (
        <div className="card animate-fade-in">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="font-black text-3xl mb-1" style={{fontFamily: 'Outfit, sans-serif'}}>{lapangan.nama}</h1>
              <div className="text-slate-400 text-sm">📍 {lapangan.kabupaten}, {lapangan.provinsi}</div>
              <div className="flex items-center gap-2 mt-2">
                <span className="badge badge-blue">{JENIS_RUMPUT_LABEL[lapangan.jenisRumput] || lapangan.jenisRumput}</span>
                {lapangan.isVerified && <span className="badge badge-green">✓ Terverifikasi</span>}
                {hargaList.length > 0 && (
                  <span className="badge badge-yellow">💰 dari {formatRupiah(Math.min(...hargaList.map((h: any) => h.harga)))}/jam</span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button id="btn-edit-lapangan" onClick={() => setEditMode(!editMode)} className="btn-secondary text-sm py-2 px-4">
                {editMode ? "Batal" : "✏️ Edit Info Dasar"}
              </button>
            </div>
          </div>

          {editMode && (
            <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Nama Lapangan</label>
                <input className="input-field" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              </div>
              <div>
                <label className="label-field">Jenis Rumput</label>
                <select className="input-field" value={form.jenisRumput} onChange={(e) => setForm({ ...form, jenisRumput: e.target.value })}>
                  {Object.entries(JENIS_RUMPUT_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label-field">Alamat</label>
                <input className="input-field" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="label-field">Deskripsi</label>
                <textarea className="input-field resize-none h-20" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="label-field">Fasilitas (Pisahkan dengan koma)</label>
                <input className="input-field" placeholder="Parkir, Toilet, Kantin..." value={form.fasilitas} onChange={(e) => setForm({ ...form, fasilitas: e.target.value })} />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button onClick={handleSave} className="btn-primary">💾 Simpan</button>
              </div>
            </div>
          )}
        </div>
      )}

      <h2 className="text-2xl font-bold capitalize">
        {activeTab === "detail" ? "Profil Lapangan" : activeTab}
      </h2>

      {activeTab === "jadwal" && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Kelola Slot Jadwal</h3>
              {savingJadwal && <span className="text-slate-400 text-sm animate-pulse">Menyimpan...</span>}
            </div>
            <p className="text-slate-400 text-sm mb-4">
              Klik slot <strong className="text-slate-300">abu-abu</strong> untuk <strong className="text-emerald-400">membuka (Available)</strong>.
              Klik slot <strong className="text-emerald-400">hijau</strong> untuk <strong className="text-slate-400">memblokirnya</strong>.
              Slot <strong className="text-red-400">merah</strong> sudah dipesan tim, tidak bisa diubah.
            </p>

            <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
              {dates.map((date) => {
                const d = new Date(date);
                const isToday = date === new Date().toISOString().split("T")[0];
                return (
                  <button key={date} id={`date-${date}`}
                    onClick={() => setSelectedDate(date)}
                    className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-xl text-sm transition-all ${
                      selectedDate === date ? "text-white" : "text-slate-400"
                    }`}
                    style={selectedDate === date
                      ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)', minWidth: '56px'}
                      : {background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', minWidth: '56px'}}>
                    <span className="text-xs">{d.toLocaleDateString("id-ID", { weekday: "short" })}</span>
                    <span className="font-bold">{d.getDate()}</span>
                    {isToday && <span className="text-xs text-cyan-400">Hari ini</span>}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {JAM_TERSEDIA.map((jam) => {
                const slot = jadwal.find((j) => j.jamMulai === jam);
                const status = slot?.status;
                const cls = !status ? "slot-blocked" : status === "AVAILABLE" ? "slot-available" : status === "BOOKED" ? "slot-booked" : "slot-blocked";
                const label = !status ? "Klik Buka" : status === "AVAILABLE" ? "Tersedia" : status === "BOOKED" ? "Dipesan" : "Diblokir";
                return (
                  <div key={jam} className="relative group/slot">
                    <button id={`jadwal-${jam}`}
                      onClick={() => handleSlotClick(jam, status)} disabled={status === "BOOKED"}
                      className={`${cls} w-full`} title={status === "BOOKED" ? "Sudah dipesan" : !status ? "Klik buka" : "Klik blokir"}>
                      {jam}
                      <div className="text-xs opacity-70">{label}</div>
                    </button>
                    {slot && status !== "BOOKED" && (
                      <button onClick={() => handleHapusJadwal(slot.id)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity z-10"
                        style={{background: 'rgba(239,68,68,0.9)'}} title="Hapus slot ini">✕</button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded" style={{background: 'rgba(148,163,184,0.2)', border: '1px solid rgba(148,163,184,0.2)'}} />Belum dibuka</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded" style={{background: 'rgba(16,185,129,0.3)'}} />Tersedia</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded" style={{background: 'rgba(239,68,68,0.3)'}} />Dipesan</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "harga" && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Tambah Slot Harga</h3>
            <p className="text-slate-400 text-sm mb-4">Contoh: Siang Hari (06:00–18:00) = Rp 100.000</p>
            <form onSubmit={handleTambahHarga} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="label-field">Label</label><input className="input-field" placeholder="Siang Hari" value={hargaForm.label} onChange={(e) => setHargaForm({ ...hargaForm, label: e.target.value })} required /></div>
              <div><label className="label-field">Harga/Jam (Rp)</label><input type="number" className="input-field" placeholder="100000" value={hargaForm.harga} onChange={(e) => setHargaForm({ ...hargaForm, harga: e.target.value })} required min="0" /></div>
              <div><label className="label-field">Jam Mulai</label><select className="input-field" value={hargaForm.jamMulai} onChange={(e) => setHargaForm({ ...hargaForm, jamMulai: e.target.value })}>{JAM_TERSEDIA.map(j => <option key={j} value={j}>{j}</option>)}</select></div>
              <div><label className="label-field">Jam Selesai</label><select className="input-field" value={hargaForm.jamSelesai} onChange={(e) => setHargaForm({ ...hargaForm, jamSelesai: e.target.value })}>{JAM_TERSEDIA.map(j => <option key={j} value={j}>{j}</option>)}</select></div>
              <div className="md:col-span-2"><button type="submit" className="btn-primary">+ Tambah Harga</button></div>
            </form>
          </div>
          {hargaList.length === 0 ? (
            <div className="card text-center py-12"><div className="text-4xl mb-3">💰</div><p className="text-slate-400">Belum ada harga.</p></div>
          ) : (
            <div className="space-y-3">
              {hargaList.map((h) => (
                <div key={h.id} className="card flex justify-between items-center">
                  <div><div className="font-bold">{h.label}</div><div className="text-slate-400 text-sm">{h.jamMulai} — {h.jamSelesai}</div></div>
                  <div className="flex gap-4 items-center">
                    <div className="font-black text-xl text-cyan-400">{formatRupiah(h.harga)}<span className="text-sm font-normal text-slate-400">/jam</span></div>
                    <button onClick={() => handleHapusHarga(h.id)} className="text-red-400 hover:text-red-300 text-sm">Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "foto" && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <label className="flex items-center justify-center gap-3 cursor-pointer py-8 rounded-xl border-2 border-dashed border-white/10 hover:border-cyan-500/30 transition-colors">
              <span className="text-3xl">{uploadingFoto ? "⏳" : "📸"}</span>
              <span className="text-slate-400">{uploadingFoto ? "Mengupload..." : "Upload Foto Lapangan"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUploadFoto} />
            </label>
          </div>
          {lapangan.fotoLapangan?.length === 0 ? (
            <div className="card text-center py-12"><div className="text-4xl mb-3">📸</div><p className="text-slate-400">Belum ada foto.</p></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {lapangan.fotoLapangan?.map((foto: any) => (
                <div key={foto.id} className="relative aspect-video rounded-2xl overflow-hidden group">
                  <img src={foto.url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <button onClick={() => handleHapusFoto(foto.id)} className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 bg-red-500/90 hover:bg-red-500">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "detail" && (() => {
        const FASILITAS_OPTIONS = [
          { key: "Lampu Malam", icon: "💡" }, { key: "Ruang Ganti", icon: "🚪" },
          { key: "Parkir", icon: "🅿️" }, { key: "Toilet", icon: "🚽" },
          { key: "Kantin", icon: "🍜" }, { key: "WiFi", icon: "📶" },
          { key: "Mushola", icon: "🕌" }, { key: "Tribun", icon: "🏟️" },
        ];
        const fasilitasAktif = (lapangan.fasilitas || "").split(",").map((f: string) => f.trim()).filter(Boolean);
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="card space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div><div className="text-slate-400 text-sm">Jenis Rumput</div><div className="font-semibold mt-1">{JENIS_RUMPUT_LABEL[lapangan.jenisRumput] || lapangan.jenisRumput}</div></div>
                <div><div className="text-slate-400 text-sm">Kapasitas</div><div className="font-semibold mt-1">{lapangan.kapasitas || "-"} orang</div></div>
                <div className="col-span-2"><div className="text-slate-400 text-sm">Alamat</div><div className="font-semibold mt-1">{lapangan.alamat || "-"}</div></div>
                <div className="col-span-2"><div className="text-slate-400 text-sm">Deskripsi</div><div className="font-semibold mt-1 leading-relaxed">{lapangan.deskripsi || "-"}</div></div>
              </div>
              <div>
                <div className="text-slate-400 text-sm mb-3">Fasilitas</div>
                <div className="flex flex-wrap gap-2">
                  {FASILITAS_OPTIONS.map((f) => {
                    const aktif = fasilitasAktif.some((a: string) => a.toLowerCase() === f.key.toLowerCase());
                    return (
                      <span key={f.key} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${aktif ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300" : "bg-white/5 border-white/10 text-slate-500"}`}>{f.icon} {f.key}</span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {activeTab === "dompet" && (
        <div className="space-y-4 animate-fade-in">
          {loadingWallet ? (
            <div className="card animate-pulse h-32" />
          ) : !walletData ? (
            <div className="card text-center py-12 text-slate-400">Gagal memuat data dompet</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card text-center" style={{background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(5,150,105,0.08))', border: '1px solid rgba(16,185,129,0.2)'}}>
                  <div className="text-slate-400 text-sm mb-1">💰 Total Diterima</div><div className="text-2xl font-black text-emerald-500">{formatRupiah(walletData.saldo.total)}</div>
                </div>
                <div className="card text-center" style={{background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(217,119,6,0.08))', border: '1px solid rgba(245,158,11,0.2)'}}>
                  <div className="text-slate-400 text-sm mb-1">⏳ Menunggu Bayar</div><div className="text-2xl font-black text-amber-500">{formatRupiah(walletData.saldo.pending)}</div>
                </div>
                <div className="card text-center" style={{background: 'linear-gradient(135deg, rgba(0,194,255,0.08), rgba(124,58,237,0.08))', border: '1px solid rgba(0,194,255,0.2)'}}>
                  <div className="text-slate-400 text-sm mb-1">✅ Bisa Dicairkan</div><div className="text-2xl font-black gradient-text">{formatRupiah(walletData.saldo.bisaDicairkan)}</div>
                </div>
              </div>
              <div className="card">
                <h3 className="font-bold text-lg mb-4">📋 Riwayat Transaksi</h3>
                {walletData.transaksi.length === 0 ? (
                  <div className="text-center py-10"><div className="text-4xl mb-3">💳</div><p className="text-slate-400">Belum ada transaksi</p></div>
                ) : (
                  <div className="space-y-2">
                    {walletData.transaksi.map((t: any) => {
                      const sMap: any = { MENUNGGU: {l:'⏳ Menunggu', c:'badge-yellow'}, DIBAYAR: {l:'✅ Dibayar', c:'badge-green'}, DIKEMBALIKAN: {l:'↩️ Dikembalikan', c:'badge-gray'}, KADALUARSA: {l:'❌ Kadaluarsa', c:'badge-red'} };
                      const s = sMap[t.status] || {l:t.status, c:'badge-gray'};
                      return (
                        <div key={t.id} className="flex justify-between py-3 border-b border-white/5 last:border-0 items-center">
                          <div className="min-w-0">
                            <div className="font-medium text-sm truncate">{t.matchTim}</div>
                            <div className="text-slate-500 text-xs">{new Date(t.tanggal).toLocaleDateString('id-ID', {day:'numeric', month:'short'})} · {t.tim}</div>
                          </div>
                          <div className="flex gap-3 items-center">
                            <span className={`badge text-xs ${s.c}`}>{s.l}</span>
                            <span className={`font-bold text-sm ${t.status === 'DIBAYAR' ? 'text-emerald-400' : 'text-slate-400'}`}>+{formatRupiah(t.jumlah)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function LapanganPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-slate-400">Memuat manajemen lapangan...</div>}>
      <LapanganContent />
    </Suspense>
  );
}
