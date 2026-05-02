"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, Suspense } from "react";

const navTim = [
  { href: "/dashboard", label: "Beranda", icon: "🏠" },
  { href: "/dashboard/tim", label: "Tim Saya", icon: "⚽" },
  { href: "/dashboard/sparing", label: "Sparing", icon: "🥊" },
  { href: "/dashboard/profil", label: "Profil", icon: "👤" },
];

const navAdmin = [
  { href: "/dashboard", label: "Beranda", icon: "🏠" },
  { href: "/dashboard/lapangan?tab=jadwal", label: "Jadwal", icon: "📅" },
  { href: "/dashboard/lapangan?tab=harga", label: "Harga", icon: "💰" },
  { href: "/dashboard/lapangan?tab=foto", label: "Foto", icon: "📸" },
  { href: "/dashboard/lapangan?tab=detail", label: "Profil Lapangan", icon: "🏟️" },
  { href: "/dashboard/lapangan?tab=dompet", label: "Dompet", icon: "💳" },
  { href: "/dashboard/profil", label: "Profil Admin", icon: "👤" },
];

function SidebarLinks({ navLinks, onClick }: { navLinks: any[], onClick?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "jadwal";

  return (
    <>
      {navLinks.map((link) => {
        let isActive = false;
        if (link.href.includes("?tab=")) {
          const linkTab = link.href.split("?tab=")[1];
          isActive = pathname === "/dashboard/lapangan" && currentTab === linkTab;
        } else {
          isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href) && !link.href.includes("?tab="));
        }

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`sidebar-link ${isActive ? "active" : ""}`}
            onClick={onClick}
          >
            <span className="text-xl">{link.icon}</span>
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

// ... in DashboardLayout ...
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [notifCount, setNotifCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    const fetchNotif = async () => {
      try {
        const res = await fetch("/api/notifikasi");
        if (res.ok) {
          const data = await res.json();
          setNotifCount(data.filter((n: any) => !n.dibaca).length);
        }
      } catch {}
    };
    if (session) {
      fetchNotif();
      const interval = setInterval(fetchNotif, 10000);
      return () => clearInterval(interval);
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen hero-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-float">⚽</div>
          <div className="text-slate-400">Memuat...</div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const role = (session.user as any).role;
  const navLinks = role === "ADMIN_LAPANGAN" ? navAdmin : navTim;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 z-40 glass border-r border-white/5">
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{background: 'linear-gradient(135deg, #00C2FF, #7C3AED)'}}>
              ⚽
            </div>
            <span className="font-black text-lg">
              <span className="gradient-text">TarkamIn</span>
              <span className="text-white"> ID</span>
            </span>
          </Link>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-white/5">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
              style={{background: 'linear-gradient(135deg, #00C2FF22, #7C3AED22)', border: '1px solid rgba(0,194,255,0.2)'}}>
              {session.user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">{session.user?.name}</div>
              <div className="badge badge-blue text-xs mt-0.5">
                {role === "ADMIN_LAPANGAN" ? "Admin Lapangan" : role === "TIM" ? "Tim" : role}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <Suspense fallback={<div className="p-4 text-slate-500">Loading...</div>}>
            <SidebarLinks navLinks={navLinks} />
          </Suspense>
        </nav>

        {/* Notif & Logout */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <Link href="/dashboard/notifikasi"
            className={`sidebar-link relative ${pathname === "/dashboard/notifikasi" ? "active" : ""}`}>
            <span className="text-xl">🔔</span>
            Notifikasi
            {notifCount > 0 && (
              <span className="ml-auto badge badge-red text-xs">{notifCount}</span>
            )}
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="sidebar-link w-full text-left text-red-400 hover:text-red-300"
            style={{"--hover-bg": "rgba(239,68,68,0.08)"} as any}
          >
            <span className="text-xl">🚪</span>
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">⚽</span>
          <span className="font-black text-sm gradient-text">TarkamIn ID</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/notifikasi" className="relative p-2">
            <span className="text-xl">🔔</span>
            {notifCount > 0 && (
              <span className="notif-dot">{notifCount}</span>
            )}
          </Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
            <span className="text-xl">{sidebarOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <aside className="absolute left-0 top-0 bottom-0 w-72 glass" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 pt-16 space-y-1">
              <Suspense fallback={<div className="p-4 text-slate-500">Loading...</div>}>
                <SidebarLinks navLinks={navLinks} onClick={() => setSidebarOpen(false)} />
              </Suspense>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="sidebar-link w-full text-left text-red-400"
              >
                <span className="text-xl">🚪</span>
                Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0 min-h-screen">
        <div className="max-w-6xl mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
