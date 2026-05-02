"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Email atau password salah");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen hero-bg grid-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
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
          <h1 className="font-black text-3xl text-white mb-2">Selamat Datang!</h1>
          <p className="text-slate-400">Masuk ke akun TarkamIn ID kamu</p>
        </div>

        {/* Form */}
        <div className="glass rounded-3xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="px-4 py-3 rounded-xl text-sm text-red-400 animate-fade-in"
                style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)'}}>
                ⚠️ {error}
              </div>
            )}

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
              <label className="label-field">Password</label>
              <input
                type="password"
                id="password"
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              id="btn-login"
              disabled={loading}
              className="btn-primary w-full text-base py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Memproses...
                </span>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Belum punya akun?{" "}
              <Link href="/register" className="text-cyan-400 font-semibold hover:underline">
                Daftar Sekarang
              </Link>
            </p>
          </div>
        </div>

        {/* Demo accounts info */}
        <div className="mt-6 glass rounded-2xl p-4 text-xs text-slate-400">
          <p className="font-semibold text-slate-300 mb-2">💡 Untuk testing:</p>
          <p>Daftar dulu sebagai <strong>Tim</strong> atau <strong>Admin Lapangan</strong></p>
          <p className="mt-1">Akses dari teman: <code className="text-cyan-400">http://[IP-laptop]:3000</code></p>
        </div>
      </div>
    </div>
  );
}
