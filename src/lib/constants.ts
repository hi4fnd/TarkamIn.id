// Data daerah Indonesia (Provinsi & Kabupaten/Kota yang umum)
export const DAERAH_INDONESIA: Record<string, string[]> = {
  "DKI Jakarta": [
    "Jakarta Pusat",
    "Jakarta Utara",
    "Jakarta Barat",
    "Jakarta Selatan",
    "Jakarta Timur",
  ],
  "Jawa Barat": [
    "Bandung",
    "Bekasi",
    "Bogor",
    "Depok",
    "Cimahi",
    "Tasikmalaya",
    "Sukabumi",
    "Cirebon",
    "Garut",
    "Karawang",
  ],
  "Jawa Tengah": [
    "Semarang",
    "Solo",
    "Purwokerto",
    "Magelang",
    "Purworejo",
    "Kebumen",
    "Klaten",
    "Kudus",
    "Pati",
    "Salatiga",
    "Tegal",
    "Brebes",
    "Cilacap",
    "Banjarnegara",
    "Wonosobo",
    "Temanggung",
  ],
  "Jawa Timur": [
    "Surabaya",
    "Malang",
    "Sidoarjo",
    "Gresik",
    "Mojokerto",
    "Kediri",
    "Blitar",
    "Madiun",
    "Jember",
    "Banyuwangi",
  ],
  "DI Yogyakarta": [
    "Yogyakarta",
    "Sleman",
    "Bantul",
    "Kulon Progo",
    "Gunung Kidul",
  ],
  Banten: ["Tangerang", "Serang", "Cilegon", "Tangerang Selatan", "Lebak"],
  "Sumatera Utara": [
    "Medan",
    "Binjai",
    "Deli Serdang",
    "Simalungun",
    "Asahan",
  ],
  "Sumatera Barat": ["Padang", "Bukittinggi", "Payakumbuh", "Pariaman"],
  "Sumatera Selatan": ["Palembang", "Prabumulih", "Lubuklinggau", "Lahat"],
  Riau: ["Pekanbaru", "Dumai", "Bengkalis", "Siak"],
  Kalimantan: ["Pontianak", "Samarinda", "Balikpapan", "Banjarmasin"],
  Sulawesi: ["Makassar", "Manado", "Palu", "Kendari", "Gorontalo"],
  Bali: [
    "Denpasar",
    "Badung",
    "Gianyar",
    "Tabanan",
    "Buleleng",
    "Klungkung",
  ],
  "Nusa Tenggara": ["Mataram", "Kupang", "Ende", "Bima"],
};

export const LEVEL_TIM_LABEL: Record<string, string> = {
  PEMULA: "Pemula",
  AMATIR: "Amatir",
  SEMI_PRO: "Semi Pro",
  PRO: "Pro",
};

export const JENIS_RUMPUT_LABEL: Record<string, string> = {
  SINTETIS: "Rumput Sintetis",
  VINYL: "Vinyl",
  PARQUET: "Parquet",
  SEMEN: "Semen",
};

export const STATUS_JADWAL_LABEL: Record<string, string> = {
  AVAILABLE: "Tersedia",
  BOOKED: "Sudah Dibooking",
  BLOCKED: "Diblokir",
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatTanggal(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export const JAM_TERSEDIA = [
  "04:00", "05:00", "06:00", "07:00", "08:00", "09:00",
  "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
  "16:00", "17:00", "18:00", "19:00", "20:00", "21:00",
  "22:00", "23:00", "00:00", "01:00", "02:00", "03:00",
];
