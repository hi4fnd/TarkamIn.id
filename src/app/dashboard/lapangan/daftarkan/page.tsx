"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DAERAH_INDONESIA, JENIS_RUMPUT_LABEL } from "@/lib/constants";

export default function DaftarkanLapanganPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nama: "", deskripsi: "", alamat: "", provinsi: "", kabupaten: "",
    jenisRumput: "SINTETIS", kapasitas: "", fasilitas: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const provinsiList = Object.keys(DAERAH_INDONESIA);
  const kabupatenList = form.provinsi ? DAERAH_INDONESIA[form.provinsi] || [] : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama || !form.provinsi || !form.kabupaten) {
      setError("Nama, provinsi, dan kabupaten wajib diisi"); return;
    }
    setLoading(true);
    const res = await fetch("/api/lapangan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error); return; }
    router.push(`/dashboard/lapangan/${data.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/lapangan" className="text-slate-400 hover:text-white transition-colors">← Kembali</Link>
        <span className="text-slate-600">/</span>
        <span className="text-slate-300">Daftarkan Lapangan</span>
      </div>

      <div className="mb-8">
        <h1 className="font-black text-3xl mb-2" style={{fontFamily: 'Outfit, sans-serif'}}>Daftarkan Lapangan</h1>
        <p className="text-slate-400">Isi detail lapangan futsal kamu</p>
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
            <label className="label-field">Nama Lapangan *</label>
            <input id="nama-lapangan" className="input-field" placeholder="Contoh: Mahkota Sport Center"
              value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
          </div>

          <div>
            <label className="label-field">Deskripsi</label>
            <textarea className="input-field resize-none h-24" placeholder="Ceritakan lapangan kamu..."
              value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
          </div>

          <div>
            <label className="label-field">Alamat Lengkap</label>
            <input className="input-field" placeholder="Jl. ..."
              value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Provinsi *</label>
              <select id="provinsi-lapangan" className="input-field" value={form.provinsi}
                onChange={(e) => setForm({ ...form, provinsi: e.target.value, kabupaten: "" })} required>
                <option value="">Pilih Provinsi</option>
                {provinsiList.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Kota / Kabupaten *</label>
              <select id="kabupaten-lapangan" className="input-field" value={form.kabupaten}
                onChange={(e) => setForm({ ...form, kabupaten: e.target.value })}
                disabled={!form.provinsi} required>
                <option value="">Pilih Kabupaten</option>
                {kabupatenList.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label-field">Jenis Rumput</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(JENIS_RUMPUT_LABEL).map(([val, label]) => (
                <button key={val} type="button" id={`rumput-${val.toLowerCase()}`}
                  onClick={() => setForm({ ...form, jenisRumput: val })}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                    form.jenisRumput === val ? "text-white" : "text-slate-400"
                  }`}
                  style={form.jenisRumput === val
                    ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'}
                    : {background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)'}}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Kapasitas Penonton</label>
              <input type="number" className="input-field" placeholder="Contoh: 100"
                value={form.kapasitas} onChange={(e) => setForm({ ...form, kapasitas: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Fasilitas (opsional)</label>
              <input className="input-field" placeholder="Parkir, Toilet, Kantin..."
                value={form.fasilitas} onChange={(e) => setForm({ ...form, fasilitas: e.target.value })} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/dashboard/lapangan" className="btn-secondary flex-1 text-center">Batal</Link>
            <button type="submit" id="btn-daftarkan" disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50">
              {loading ? "Mendaftarkan..." : "Daftarkan Lapangan →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
