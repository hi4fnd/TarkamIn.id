"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const ROLES = [
  {
    value: "TIM",
    icon: "⚽",
    title: "Tim Futsal",
    desc: "Buat tim, cari lawan sparing, dan booking lapangan",
  },
  {
    value: "ADMIN_LAPANGAN",
    icon: "🏟️",
    title: "Penyedia Lapangan",
    desc: "Daftarkan lapangan, kelola jadwal, dan terima booking",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    telepon: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role: string) => {
    setForm({ ...form, role });
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Password tidak cocok");
      return;
    }
    if (form.password.length < 8) {
      setError("Password minimal 8 karakter");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: form.nama,
        email: form.email,
        password: form.password,
        role: form.role,
        telepon: form.telepon,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Terjadi kesalahan");
      return;
    }

    router.push("/login?registered=true");
  };

  return (
    <div className="min-h-screen hero-bg grid-bg flex items-center justify-center p-6">
      <div className="w-full max-w-lg animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
              style={{background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'}}>
              ⚽
            </div>
            <span className="font-black text-2xl">
              <span className="gradient-text">TarkamIn</span>
              <span className="text-white"> ID</span>
            </span>
          </Link>
          <h1 className="font-black text-3xl text-white mb-2">Buat Akun</h1>
          <p className="text-slate-400">
            {step === 1 ? "Pilih role kamu" : `Daftar sebagai ${form.role === "TIM" ? "Tim Futsal" : "Penyedia Lapangan"}`}
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step >= s
                  ? "text-white"
                  : "text-slate-500 bg-slate-800"
              }`}
                style={step >= s ? {background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'} : {}}>
                {s}
              </div>
              {s < 2 && (
                <div className={`h-px flex-1 transition-all ${step > s ? "bg-cyan-500" : "bg-slate-700"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="glass rounded-3xl p-8">
          {step === 1 ? (
            /* Step 1: Pilih Role */
            <div className="space-y-4">
              <p className="text-slate-400 text-sm mb-6 text-center">
                Pilih role sesuai kebutuhanmu. Ini akan menentukan fitur yang tersedia.
              </p>
              {ROLES.map((role) => (
                <button
                  key={role.value}
                  id={`role-${role.value.toLowerCase()}`}
                  onClick={() => handleRoleSelect(role.value)}
                  className="w-full text-left p-5 rounded-2xl transition-all duration-300 group"
                  style={{background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)'}}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0,194,255,0.4)';
                    e.currentTarget.style.background = 'rgba(0,194,255,0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{role.icon}</div>
                    <div>
                      <div className="font-bold text-lg text-white">{role.title}</div>
                      <div className="text-slate-400 text-sm mt-0.5">{role.desc}</div>
                    </div>
                    <div className="ml-auto text-slate-600 group-hover:text-cyan-400 transition-colors">→</div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            /* Step 2: Form Data */
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="px-4 py-3 rounded-xl text-sm text-red-400"
                  style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)'}}>
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label className="label-field">Nama Lengkap</label>
                <input
                  type="text"
                  id="nama"
                  className="input-field"
                  placeholder="Nama kamu"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label-field">Email</label>
                <input
                  type="email"
                  id="email"
                  className="input-field"
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label-field">Nomor Telepon (opsional)</label>
                <input
                  type="tel"
                  id="telepon"
                  className="input-field"
                  placeholder="08xxxxxxxxxx"
                  value={form.telepon}
                  onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                />
              </div>

              <div>
                <label className="label-field">Password</label>
                <input
                  type="password"
                  id="password"
                  className="input-field"
                  placeholder="Minimal 8 karakter"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label-field">Konfirmasi Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  className="input-field"
                  placeholder="Ulangi password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">
                  ← Kembali
                </button>
                <button
                  type="submit"
                  id="btn-register"
                  disabled={loading}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {loading ? "Memproses..." : "Daftar Sekarang →"}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-slate-400 text-sm mt-6">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-cyan-400 font-semibold hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
