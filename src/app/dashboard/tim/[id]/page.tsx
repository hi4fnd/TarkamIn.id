"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DAERAH_INDONESIA, LEVEL_TIM_LABEL, formatTanggal } from "@/lib/constants";

interface Pemain { id: string; nama: string; nomorPunggung: number; posisi: string | null; }
interface AlbumFoto { id: string; url: string; caption: string | null; }
interface Tim {
  id: string; nama: string; deskripsi: string | null; level: string; logoUrl: string | null;
  isAvailable: boolean; provinsi: string | null; kabupaten: string | null;
  pemain: Pemain[]; albumFoto: AlbumFoto[];
}

export default function DetailTimPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [tim, setTim] = useState<Tim | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<any>({});
  const [pemainForm, setPemainForm] = useState({ nama: "", nomorPunggung: "", posisi: "" });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"detail" | "pemain" | "album">("detail");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);

  const loadTim = async () => {
    const res = await fetch(`/api/tim/${id}`);
    if (res.ok) {
      const data = await res.json();
      setTim(data);
      setForm({
        nama: data.nama, deskripsi: data.deskripsi || "", level: data.level,
        provinsi: data.provinsi || "", kabupaten: data.kabupaten || "",
        isAvailable: data.isAvailable,
      });
    } else {
      router.push("/dashboard/tim");
    }
    setLoading(false);
  };

  useEffect(() => { loadTim(); }, [id]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(`/api/tim/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { await loadTim(); setEditMode(false); }
    setSaving(false);
  };

  const handleToggleAvailable = async () => {
    const res = await fetch(`/api/tim/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, isAvailable: !tim?.isAvailable }),
    });
    if (res.ok) await loadTim();
  };

  const handleTambahPemain = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/tim/${id}/pemain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pemainForm),
    });
    if (res.ok) { await loadTim(); setPemainForm({ nama: "", nomorPunggung: "", posisi: "" }); }
  };

  const handleHapusPemain = async (pemainId: string) => {
    if (!confirm("Hapus pemain ini?")) return;
    await fetch(`/api/tim/${id}/pemain?pemainId=${pemainId}`, { method: "DELETE" });
    await loadTim();
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "logo");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const { url } = await res.json();
      await fetch(`/api/tim/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, logoUrl: url }),
      });
      await loadTim();
    }
    setUploadingLogo(false);
  };

  const handleUploadAlbum = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFoto(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "album");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const { url } = await res.json();
      await fetch(`/api/tim/${id}/album`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      await loadTim();
    }
    setUploadingFoto(false);
  };

  const levelColor: Record<string, string> = {
    PEMULA: "badge-gray", AMATIR: "badge-blue", SEMI_PRO: "badge-purple", PRO: "badge-yellow",
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">⚽</div>
    </div>
  );

  if (!tim) return null;

  const provinsiList = Object.keys(DAERAH_INDONESIA);
  const kabupatenList = form.provinsi ? DAERAH_INDONESIA[form.provinsi] || [] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link href="/dashboard/tim" className="hover:text-white transition-colors">Tim Saya</Link>
        <span>/</span>
        <span className="text-white">{tim.nama}</span>
      </div>

      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Logo */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl overflow-hidden flex items-center justify-center text-5xl"
              style={{background: 'rgba(0,194,255,0.1)', border: '1px solid rgba(0,194,255,0.2)'}}>
              {tim.logoUrl ? (
                <img src={tim.logoUrl} alt={tim.nama} className="w-full h-full object-cover" />
              ) : "⚽"}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <span className="text-white text-xs text-center">{uploadingLogo ? "..." : "Ganti Logo"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUploadLogo} />
            </label>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>{tim.nama}</h1>
              <span className={`badge ${levelColor[tim.level]}`}>{LEVEL_TIM_LABEL[tim.level]}</span>
            </div>
            <div className="text-slate-400 mt-1 text-sm">
              📍 {tim.kabupaten && tim.provinsi ? `${tim.kabupaten}, ${tim.provinsi}` : "Daerah belum diisi"}
            </div>
            {tim.deskripsi && <p className="text-slate-300 mt-2 text-sm">{tim.deskripsi}</p>}
          </div>

          <div className="flex flex-col gap-3">
            {/* Toggle Available */}
            <button id="btn-toggle-available" onClick={handleToggleAvailable}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                tim.isAvailable ? "btn-success" : "btn-secondary"
              }`}>
              {tim.isAvailable ? "🟢 Available" : "⚫ Tidak Available"}
            </button>
            <div className="flex gap-2">
              <button id="btn-edit-tim" onClick={() => setEditMode(!editMode)}
                className="btn-secondary text-sm py-2 px-4">
                {editMode ? "Batal" : "✏️ Edit"}
              </button>
              <Link href={`/dashboard/sparing?timId=${tim.id}&provinsi=${tim.provinsi || ""}&kabupaten=${tim.kabupaten || ""}`}
                className="btn-primary text-sm py-2 px-4">
                🥊 Cari Sparing
              </Link>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        {editMode && (
          <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Nama Tim</label>
              <input className="input-field" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Level</label>
              <select className="input-field" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {Object.entries(LEVEL_TIM_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Provinsi</label>
              <select className="input-field" value={form.provinsi} onChange={(e) => setForm({ ...form, provinsi: e.target.value, kabupaten: "" })}>
                <option value="">Pilih Provinsi</option>
                {provinsiList.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Kabupaten</label>
              <select className="input-field" value={form.kabupaten} onChange={(e) => setForm({ ...form, kabupaten: e.target.value })} disabled={!form.provinsi}>
                <option value="">Pilih Kabupaten</option>
                {kabupatenList.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label-field">Deskripsi</label>
              <textarea className="input-field resize-none h-20" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button id="btn-save-tim" onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? "Menyimpan..." : "💾 Simpan Perubahan"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: "detail", label: "Detail", icon: "📋" },
          { key: "pemain", label: `Pemain (${tim.pemain.length})`, icon: "👥" },
          { key: "album", label: `Album (${tim.albumFoto.length})`, icon: "📸" },
        ].map((tab) => (
          <button key={tab.key} id={`tab-${tab.key}`}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.key
                ? "text-white"
                : "text-slate-400 hover:text-white"
            }`}
            style={activeTab === tab.key
              ? {background: 'linear-gradient(135deg, #00C2FF22, #7C3AED22)', border: '1px solid rgba(0,194,255,0.3)'}
              : {background: 'transparent', border: '1px solid transparent'}}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Pemain */}
      {activeTab === "pemain" && (
        <div className="space-y-4 animate-fade-in">
          {/* Form tambah pemain */}
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Tambah Pemain</h3>
            <form id="form-tambah-pemain" onSubmit={handleTambahPemain} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input className="input-field" placeholder="Nama pemain" value={pemainForm.nama}
                onChange={(e) => setPemainForm({ ...pemainForm, nama: e.target.value })} required />
              <input type="number" className="input-field" placeholder="No. Punggung" value={pemainForm.nomorPunggung}
                onChange={(e) => setPemainForm({ ...pemainForm, nomorPunggung: e.target.value })} required min="1" max="99" />
              <input className="input-field" placeholder="Posisi (opsional)" value={pemainForm.posisi}
                onChange={(e) => setPemainForm({ ...pemainForm, posisi: e.target.value })} />
              <button type="submit" className="btn-primary">+ Tambah</button>
            </form>
          </div>

          {/* Daftar pemain */}
          {tim.pemain.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">👥</div>
              <p className="text-slate-400">Belum ada pemain. Tambahkan pemain di atas.</p>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="table-head text-left py-3 px-4">#</th>
                    <th className="table-head text-left py-3 px-4">Nama</th>
                    <th className="table-head text-left py-3 px-4">No. Punggung</th>
                    <th className="table-head text-left py-3 px-4">Posisi</th>
                    <th className="table-head py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tim.pemain.map((p, i) => (
                    <tr key={p.id} className="hover:bg-white/2 transition-colors">
                      <td className="py-3 px-4 text-slate-500">{i + 1}</td>
                      <td className="py-3 px-4 font-medium">{p.nama}</td>
                      <td className="py-3 px-4">
                        <span className="badge badge-blue">#{p.nomorPunggung}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">{p.posisi || "-"}</td>
                      <td className="py-3 px-4">
                        <button onClick={() => handleHapusPemain(p.id)}
                          className="text-red-400 hover:text-red-300 text-sm transition-colors">
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Album */}
      {activeTab === "album" && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <label className="flex items-center justify-center gap-3 cursor-pointer py-8 rounded-xl border-2 border-dashed border-white/10 hover:border-cyan-500/30 transition-colors">
              <span className="text-3xl">{uploadingFoto ? "⏳" : "📸"}</span>
              <span className="text-slate-400">{uploadingFoto ? "Mengupload..." : "Upload Foto Tim"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUploadAlbum} />
            </label>
          </div>

          {tim.albumFoto.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">📸</div>
              <p className="text-slate-400">Belum ada foto. Upload foto pertama tim kamu!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {tim.albumFoto.map((foto) => (
                <div key={foto.id} className="aspect-square rounded-2xl overflow-hidden">
                  <img src={foto.url} alt={foto.caption || "Foto tim"} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Detail */}
      {activeTab === "detail" && (
        <div className="card animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-black gradient-text">{tim.pemain.length}</div>
              <div className="text-slate-400 text-sm mt-1">Total Pemain</div>
            </div>
            <div>
              <div className="text-2xl font-black" style={{color: '#7C3AED'}}>{LEVEL_TIM_LABEL[tim.level]}</div>
              <div className="text-slate-400 text-sm mt-1">Level</div>
            </div>
            <div>
              <div className={`text-2xl font-black ${tim.isAvailable ? "text-emerald-400" : "text-slate-500"}`}>
                {tim.isAvailable ? "✓" : "✗"}
              </div>
              <div className="text-slate-400 text-sm mt-1">Status</div>
            </div>
            <div>
              <div className="text-2xl font-black text-amber-400">{tim.albumFoto.length}</div>
              <div className="text-slate-400 text-sm mt-1">Foto</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
