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

export default function PublicTimPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [tim, setTim] = useState<Tim | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"detail" | "pemain" | "album">("detail");

  useEffect(() => {
    const loadTim = async () => {
      try {
        const res = await fetch(`/api/tim/${id}`);
        if (res.ok) {
          setTim(await res.json());
        } else {
          router.push("/");
        }
      } catch {
        router.push("/");
      } finally {
        setLoading(false);
      }
    };
    loadTim();
  }, [id, router]);

  const levelColor: Record<string, string> = {
    PEMULA: "badge-gray", AMATIR: "badge-blue", SEMI_PRO: "badge-purple", PRO: "badge-yellow",
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-5xl animate-float">⚽</div>
    </div>
  );

  if (!tim) return null;

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Logo */}
          <div className="w-24 h-24 rounded-2xl overflow-hidden flex items-center justify-center text-5xl flex-shrink-0"
            style={{ background: 'rgba(0,194,255,0.1)', border: '1px solid rgba(0,194,255,0.2)' }}>
            {tim.logoUrl ? (
              <img src={tim.logoUrl} alt={tim.nama} className="w-full h-full object-cover" />
            ) : "⚽"}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-black text-3xl" style={{ fontFamily: 'Outfit, sans-serif' }}>{tim.nama}</h1>
              <span className={`badge ${levelColor[tim.level]}`}>{LEVEL_TIM_LABEL[tim.level]}</span>
              {tim.isAvailable && <span className="badge badge-green text-xs">🟢 Available Sparing</span>}
            </div>
            <div className="text-slate-400 mt-1 text-sm">
              📍 {tim.kabupaten && tim.provinsi ? `${tim.kabupaten}, ${tim.provinsi}` : "Daerah belum diisi"}
            </div>
            {tim.deskripsi && <p className="text-slate-300 mt-2 text-sm">{tim.deskripsi}</p>}
          </div>

          <div className="flex flex-col gap-3">
            <Link href={`/dashboard/sparing?timId=${tim.id}&provinsi=${tim.provinsi || ""}&kabupaten=${tim.kabupaten || ""}`}
              className="btn-primary py-2 px-6">
              🥊 Ajak Sparing
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: "detail", label: "Detail", icon: "📋" },
          { key: "pemain", label: `Pemain (${tim.pemain.length})`, icon: "👥" },
          { key: "album", label: `Album (${tim.albumFoto.length})`, icon: "📸" },
        ].map((tab) => (
          <button key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === tab.key
                ? "text-white"
                : "text-slate-400 hover:text-white"
              }`}
            style={activeTab === tab.key
              ? { background: 'linear-gradient(135deg, #00C2FF22, #7C3AED22)', border: '1px solid rgba(0,194,255,0.3)' }
              : { background: 'transparent', border: '1px solid transparent' }}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Detail */}
      {activeTab === "detail" && (
        <div className="card animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-black gradient-text">{tim.pemain.length}</div>
              <div className="text-slate-400 text-sm mt-1">Total Pemain</div>
            </div>
            <div>
              <div className="text-2xl font-black" style={{ color: '#7C3AED' }}>{LEVEL_TIM_LABEL[tim.level]}</div>
              <div className="text-slate-400 text-sm mt-1">Level</div>
            </div>
            <div>
              <div className={`text-2xl font-black ${tim.isAvailable ? "text-emerald-400" : "text-slate-500"}`}>
                {tim.isAvailable ? "✓" : "✗"}
              </div>
              <div className="text-slate-400 text-sm mt-1">Sparing</div>
            </div>
            <div>
              <div className="text-2xl font-black text-amber-400">{tim.albumFoto.length}</div>
              <div className="text-slate-400 text-sm mt-1">Foto</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Pemain */}
      {activeTab === "pemain" && (
        <div className="space-y-4 animate-fade-in">
          {tim.pemain.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">👥</div>
              <p className="text-slate-400">Tim ini belum mendaftarkan pemain.</p>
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
          {tim.albumFoto.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">📸</div>
              <p className="text-slate-400">Belum ada foto album.</p>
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
    </div>
  );
}
