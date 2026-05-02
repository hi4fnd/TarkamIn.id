import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  const features = [
    {
      icon: "⚽",
      title: "Cari Sparing Mudah",
      desc: "Temukan lawan sparring futsal di daerahmu dengan cepat dan mudah",
    },
    {
      icon: "🏟️",
      title: "Booking Lapangan",
      desc: "Pilih slot jadwal lapangan secara real-time seperti pesan tiket kereta",
    },
    {
      icon: "🗳️",
      title: "Polling Lapangan",
      desc: "Dua tim voting bersama untuk memilih lapangan yang paling cocok",
    },
    {
      icon: "💳",
      title: "Pembayaran Aman",
      desc: "Dana ditahan sistem, cair setelah pertandingan selesai",
    },
    {
      icon: "📱",
      title: "Notifikasi Real-time",
      desc: "Dapat notif langsung saat ada tantangan sparing masuk",
    },
    {
      icon: "📊",
      title: "Dashboard Admin",
      desc: "Admin lapangan kelola jadwal & harga dengan mudah",
    },
  ];

  const steps = [
    { num: "01", title: "Daftar & Pilih Role", desc: "Daftar sebagai Tim atau Admin Lapangan" },
    { num: "02", title: "Buat Tim / Daftarkan Lapangan", desc: "Lengkapi detail tim atau lapangan kamu" },
    { num: "03", title: "Cari Sparing", desc: "Set status available dan cari lawan di daerahmu" },
    { num: "04", title: "Deal & Bayar", desc: "Polling lapangan, pilih jadwal, dan selesaikan pembayaran" },
  ];

  return (
    <main className="hero-bg grid-bg min-h-screen">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl" style={{background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'}}>
              ⚽
            </div>
            <span className="font-black text-xl tracking-tight">
              <span className="gradient-text">TarkamIn</span>
              <span className="text-white"> ID</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#fitur" className="hover:text-white transition-colors">Fitur</a>
            <a href="#cara-kerja" className="hover:text-white transition-colors">Cara Kerja</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm py-2">
              Masuk
            </Link>
            <Link href="/register" className="btn-primary text-sm py-2">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm animate-fade-in"
          style={{background: 'rgba(0,194,255,0.1)', border: '1px solid rgba(0,194,255,0.3)'}}>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-300">Platform Futsal #1 di Indonesia</span>
        </div>

        <h1 className="font-black text-5xl md:text-7xl mb-6 leading-tight animate-fade-in"
          style={{fontFamily: 'Outfit, sans-serif', animationDelay: '0.1s'}}>
          Cari Lawan Sparing
          <br />
          <span className="gradient-text">Futsal Sekarang!</span>
        </h1>

        <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 animate-fade-in"
          style={{animationDelay: '0.2s'}}>
          TarkamIn ID mempertemukan tim futsal, menghubungkan dengan lapangan terbaik,
          dan memudahkan booking secara real-time.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in"
          style={{animationDelay: '0.3s'}}>
          <Link href="/register" className="btn-primary text-base px-8 py-4 w-full sm:w-auto">
            🚀 Mulai Gratis
          </Link>
          <Link href="/login" className="btn-secondary text-base px-8 py-4 w-full sm:w-auto">
            Sudah punya akun? Masuk
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-20 animate-fade-in"
          style={{animationDelay: '0.4s'}}>
          {[
            { val: "500+", label: "Tim Terdaftar" },
            { val: "120+", label: "Lapangan" },
            { val: "1K+", label: "Sparing Selesai" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-black text-3xl gradient-text">{stat.val}</div>
              <div className="text-slate-500 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="font-black text-4xl mb-4" style={{fontFamily: 'Outfit, sans-serif'}}>
            Semua yang Kamu Butuhkan
          </h2>
          <p className="text-slate-400 text-lg">Satu platform untuk semua kebutuhan futsal kamu</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card-interactive group">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-xl mb-2 group-hover:text-cyan-400 transition-colors">
                {f.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="cara-kerja" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="font-black text-4xl mb-4" style={{fontFamily: 'Outfit, sans-serif'}}>
            Cara Kerja
          </h2>
          <p className="text-slate-400 text-lg">Dari daftar sampai sparing, cuma 4 langkah</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <div key={i} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-full w-full h-px z-10"
                  style={{background: 'linear-gradient(to right, rgba(0,194,255,0.5), transparent)'}} />
              )}
              <div className="card text-center">
                <div className="text-4xl font-black gradient-text mb-3">{step.num}</div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="rounded-3xl p-12 text-center relative overflow-hidden"
          style={{background: 'linear-gradient(135deg, rgba(0,194,255,0.1), rgba(124,58,237,0.1))', border: '1px solid rgba(0,194,255,0.2)'}}>
          <div className="absolute inset-0 opacity-10"
            style={{background: 'radial-gradient(circle at 50% 50%, #00C2FF, transparent 70%)'}} />
          <h2 className="font-black text-4xl mb-4 relative" style={{fontFamily: 'Outfit, sans-serif'}}>
            Siap Tanding? <span className="gradient-text">Daftar Sekarang!</span>
          </h2>
          <p className="text-slate-400 text-lg mb-8 relative">
            Gratis untuk tim. Bergabunglah dengan ribuan tim futsal di seluruh Indonesia.
          </p>
          <Link href="/register" className="btn-primary text-lg px-10 py-4 relative inline-block">
            ⚽ Daftar Sekarang — Gratis!
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-500 text-sm">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-2xl">⚽</span>
            <span className="font-bold text-white">TarkamIn ID</span>
          </div>
          <p>© 2025 TarkamIn ID. Platform Futsal Indonesia.</p>
        </div>
      </footer>
    </main>
  );
}
