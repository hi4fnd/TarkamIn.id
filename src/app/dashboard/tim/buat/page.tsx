"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DAERAH_INDONESIA, LEVEL_TIM_LABEL } from "@/lib/constants";

export default function BuatTimPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nama: "",
    deskripsi: "",
    level: "PEMULA",
    provinsi: "",
    kabupaten: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const provinsiList = Object.keys(DAERAH_INDONESIA);
  const kabupatenList = form.provinsi ? DAERAH_INDONESIA[form.provinsi] || [] : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.nama.trim()) { setError("Nama tim wajib diisi"); return; }
    setLoading(true);
    const res = await fetch("/api/tim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Gagal membuat tim"); return; }
    router.push(`/dashboard/tim/${data.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/tim" className="text-slate-400 hover:text-white transition-colors">← Kembali</Link>
        <span className="text-slate-600">/</span>
        <span className="text-slate-300">Buat Tim</span>
      </div>

      <div className="mb-8">
        <h1 className="font-black text-3xl mb-2" style={{fontFamily: 'Outfit, sans-serif'}}>Buat Tim Baru</h1>
        <p className="text-slate-400">Isi detail tim futsal kamu</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="px-4 py-3 rounded-xl text-sm text-red-400"
              style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)'}}>
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="label-field">Nama Tim *</label>
            <input id="nama-tim" className="input-field" placeholder="Contoh: Pandawa FC" value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
          </div>

          <div>
            <label className="label-field">Deskripsi Tim</label>
            <textarea id="deskripsi-tim" className="input-field resize-none h-24" placeholder="Cerita singkat tentang tim kamu..."
              value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
          </div>

          <div>
            <label className="label-field">Level Tim</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(LEVEL_TIM_LABEL).map(([val, label]) => (
                <button key={val} type="button" id={`level-${val.toLowerCase()}`}
                  onClick={() => setForm({ ...form, level: val })}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                    form.level === val
                      ? "text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                  style={form.level === val
                    ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)', boxShadow: '0 4px 15px rgba(0,194,255,0.3)'}
                    : {background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)'}}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Provinsi</label>
              <select id="provinsi" className="input-field" value={form.provinsi}
                onChange={(e) => setForm({ ...form, provinsi: e.target.value, kabupaten: "" })}>
                <option value="">Pilih Provinsi</option>
                {provinsiList.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Kota / Kabupaten</label>
              <select id="kabupaten" className="input-field" value={form.kabupaten}
                onChange={(e) => setForm({ ...form, kabupaten: e.target.value })}
                disabled={!form.provinsi}>
                <option value="">Pilih Kabupaten</option>
                {kabupatenList.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/dashboard/tim" className="btn-secondary flex-1 text-center">Batal</Link>
            <button type="submit" id="btn-buat-tim" disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50">
              {loading ? "Membuat..." : "Buat Tim →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
