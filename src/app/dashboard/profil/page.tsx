"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function ProfilPage() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;
  const [profil, setProfil] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ nama: "", telepon: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/profil");
      if (res.ok) {
        const data = await res.json();
        setProfil(data);
        setForm({ nama: data.nama || "", telepon: data.telepon || "" });
      }
    };
    if (session) load();
  }, [session]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/profil", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setProfil((p: any) => ({ ...p, ...data }));
      setEditMode(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  const roleLabel: Record<string, string> = {
    TIM: "Tim Futsal",
    ADMIN_LAPANGAN: "Admin Lapangan",
    WASIT: "Wasit",
    FOTOGRAFER: "Fotografer",
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="font-black text-3xl" style={{ fontFamily: "Outfit, sans-serif" }}>
        Profil Saya
      </h1>

      {/* Info Akun */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Informasi Akun</h2>
          <button
            onClick={() => setEditMode(!editMode)}
            className="btn-secondary text-sm py-1.5 px-3"
          >
            {editMode ? "Batal" : "✏️ Edit"}
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, rgba(0,194,255,0.2), rgba(124,58,237,0.2))",
              border: "1px solid rgba(0,194,255,0.3)",
            }}
          >
            {(profil?.nama || session?.user?.name)?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-black text-2xl">{profil?.nama || session?.user?.name}</h2>
            <div className="badge badge-blue mt-1">{roleLabel[role] || role}</div>
          </div>
        </div>

        {editMode ? (
          <div className="space-y-4 pt-4 border-t border-white/5">
            <div>
              <label className="label-field">Nama</label>
              <input
                className="input-field"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field">No. Telepon</label>
              <input
                className="input-field"
                placeholder="08xx-xxxx-xxxx"
                value={form.telepon}
                onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? "Menyimpan..." : "💾 Simpan"}
              </button>
              {saved && <span className="text-emerald-400 text-sm self-center">✓ Tersimpan!</span>}
            </div>
          </div>
        ) : (
          <div className="space-y-1 pt-4 border-t border-white/5">
            {[
              { label: "Email", value: profil?.email || session?.user?.email },
              { label: "Telepon", value: profil?.telepon || "-" },
              { label: "Role", value: roleLabel[role] || role },
            ].map((item) => (
              <div key={item.label} className="flex justify-between py-2.5 border-b border-white/5 last:border-0">
                <span className="text-slate-400">{item.label}</span>
                <span className="font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lapangan Saya (hanya ADMIN_LAPANGAN) */}
      {role === "ADMIN_LAPANGAN" && profil?.lapanganList && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">🏟️ Lapangan Saya</h2>
            <Link href="/dashboard/lapangan" className="text-cyan-400 text-sm hover:text-cyan-300">
              Kelola →
            </Link>
          </div>
          {profil.lapanganList.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-3">Belum ada lapangan terdaftar</p>
              <Link href="/dashboard/lapangan/daftarkan" className="btn-primary text-sm">
                + Daftarkan Lapangan
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {profil.lapanganList.map((lap: any) => (
                <Link
                  key={lap.id}
                  href={`/dashboard/lapangan/${lap.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div>
                    <div className="font-semibold">{lap.nama}</div>
                    <div className="text-slate-400 text-xs">
                      📍 {lap.kabupaten}, {lap.provinsi}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs ${lap.isVerified ? "badge-green" : "badge-yellow"}`}>
                      {lap.isVerified ? "✓ Verified" : "Pending"}
                    </span>
                    <span className="text-slate-500 text-xs">{lap._count?.jadwal || 0} jadwal</span>
                    <span className="text-slate-500">→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        id="btn-keluar"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="btn-danger w-full"
      >
        🚪 Keluar dari Akun
      </button>
    </div>
  );
}
