"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LEVEL_TIM_LABEL } from "@/lib/constants";

interface Tim {
  id: string;
  nama: string;
  level: string;
  logoUrl: string | null;
  isAvailable: boolean;
  provinsi: string | null;
  kabupaten: string | null;
  _count: { pemain: number };
}

export default function TimPage() {
  const [timList, setTimList] = useState<Tim[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTim = async () => {
    setLoading(true);
    const res = await fetch("/api/tim");
    if (res.ok) {
      const data = await res.json();
      setTimList(data);
    }
    setLoading(false);
  };

  useEffect(() => { loadTim(); }, []);

  const levelColor: Record<string, string> = {
    PEMULA: "badge-gray",
    AMATIR: "badge-blue",
    SEMI_PRO: "badge-purple",
    PRO: "badge-yellow",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-black text-3xl" style={{fontFamily: 'Outfit, sans-serif'}}>Tim Saya</h1>
          <p className="text-slate-400 mt-1">Kelola semua tim futsal kamu</p>
        </div>
        <Link href="/dashboard/tim/buat" className="btn-primary">
          + Buat Tim
        </Link>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="card animate-pulse h-32">
              <div className="h-4 bg-slate-700 rounded w-1/2 mb-3" />
              <div className="h-3 bg-slate-800 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : timList.length === 0 ? (
        <div className="card text-center py-20">
          <div className="text-6xl mb-4">⚽</div>
          <h3 className="font-bold text-xl mb-2">Belum ada tim</h3>
          <p className="text-slate-400 mb-6">Buat tim pertama kamu dan mulai cari sparing!</p>
          <Link href="/dashboard/tim/buat" className="btn-primary inline-block">
            Buat Tim Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {timList.map((tim) => (
            <Link key={tim.id} href={`/dashboard/tim/${tim.id}`} className="card-interactive group">
              <div className="flex items-center gap-4">
                {/* Logo */}
                <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center text-3xl"
                  style={{background: 'rgba(0,194,255,0.1)', border: '1px solid rgba(0,194,255,0.2)'}}>
                  {tim.logoUrl ? (
                    <img src={tim.logoUrl} alt={tim.nama} className="w-full h-full object-cover" />
                  ) : "⚽"}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg group-hover:text-cyan-400 transition-colors">{tim.nama}</h3>
                    <span className={`badge ${levelColor[tim.level] || "badge-gray"}`}>
                      {LEVEL_TIM_LABEL[tim.level]}
                    </span>
                  </div>
                  <div className="text-slate-400 text-sm mt-1">
                    {tim.kabupaten && tim.provinsi ? `${tim.kabupaten}, ${tim.provinsi}` : "Daerah belum diisi"}
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span>👤 {tim._count.pemain} Pemain</span>
                    <span className={`flex items-center gap-1 ${tim.isAvailable ? "text-emerald-400" : "text-slate-500"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${tim.isAvailable ? "bg-emerald-400 animate-pulse" : "bg-slate-600"}`} />
                      {tim.isAvailable ? "Available" : "Tidak Available"}
                    </span>
                  </div>
                </div>

                <div className="text-slate-600 group-hover:text-slate-400 transition-colors ml-2">→</div>
              </div>
            </Link>
          ))}

          {/* Add more */}
          <Link href="/dashboard/tim/buat"
            className="card-interactive border-dashed text-center py-8 flex flex-col items-center justify-center gap-2"
            style={{borderStyle: 'dashed'}}>
            <div className="text-4xl text-slate-600">+</div>
            <div className="text-slate-500 font-medium">Buat Tim Baru</div>
          </Link>
        </div>
      )}
    </div>
  );
}
