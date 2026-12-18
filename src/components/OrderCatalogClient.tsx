"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  DiagonalBestsellersBackdrop,
  EDITORIAL_EASE,
  FadeUpReveal,
  MotionRoot,
  ScrollProgressBar,
  StoryPhotoStrip,
} from "./MotionPrimitives";

// Sesuaikan ekstensi (.jpeg / .jpg) dengan file di folder public/images/
const HERO_IMAGE = "/images/hero-bolen.jpg";
const PRODUCT_IMAGE = "/images/produk-bolen.jpg";

type CatalogTab = "standar" | "kolaborasi";

type Product = {
  id: string;
  slug: string;
  category: CatalogTab;
  name: string;
  unitLabel: string;
  price: number;
  image: string;
  gallery: string[];
  flavors: string[];
  hoverPills: string[];
  description: string;
  note: string;
  defaultFlavor?: string;
};

type CartItem = {
  key: string;
  productId: string;
  name: string;
  flavor: string;
  price: number;
  qty: number;
  unitLabel: string;
  image: string;
};

type SavedUser = {
  name: string;
  wa: string;
  point: string;
  segment: string;
};

const STORAGE_KEY = "bolen_bites_user";
const BATCH_LABEL = "PO Batch 1";
const ADMIN_WA = (process.env.NEXT_PUBLIC_ADMIN_WA || "628XXXXXXXXXX").replace(/\D/g, "");
const GAS_WEBHOOK_URL = process.env.NEXT_PUBLIC_GAS_WEBHOOK_URL || "";

const FEATURED_PRODUCTS: Product[] = [
  {
    id: "paket-standar",
    slug: "paket-standar",
    category: "standar",
    name: "PAKET STANDAR",
    unitLabel: "Box isi 6 pcs • ±3×3 cm",
    price: 20000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat", "Keju Cokelat", "Keju Lumer"],
    hoverPills: ["ZERO-CRUMBS", "LOCK-SYSTEM", "BOX OF 6"],
    description:
      "Bolen pisang mini ukuran pas sekali gigit yang dikemas dalam boks lock-system rapi. Aman masuk totebag kuliah tanpa remahan berceceran di laptop atau catatan.",
    note: "Pre-order H-1 • Dipanggang segar sesuai batch",
  },
  {
    id: "paket-coffee-pairing",
    slug: "paket-coffee-pairing",
    category: "kolaborasi",
    name: "COFFEE PAIRING",
    unitLabel: "Box isi 6 + Es Kopi Susu",
    price: 47000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat", "Keju Cokelat", "Keju Lumer"],
    hoverPills: ["ES KOPI SUSU", "COKELAT KEJU", "PO H-1"],
    description:
      "Kombinasi pas buat nemenin kelas pagi atau nugas bareng: satu boks Bolen Bites isi 6 pcs dipadukan dengan Es Kopi Susu dingin yang seimbang.",
    note: "Pre-order H-1 • Pengantaran titik temu kampus",
  },
  {
    id: "paket-ice-cream-fusion",
    slug: "paket-ice-cream-fusion",
    category: "kolaborasi",
    name: "ICE CREAM FUSION",
    unitLabel: "Box isi 6 + Es Krim Pilihan",
    price: 47000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat", "Keju Cokelat", "Keju Lumer"],
    hoverPills: ["WARM PASTRY", "ES KRIM", "LIMITED BATCH"],
    description:
      "Sensasi hangatnya pastry bolen renyah bertemu lembutnya es krim dingin pilihan. Cocok buat sharing santai bareng teman habis jam kuliah.",
    note: "Pre-order H-1 • Slot batch terbatas",
  },
];

const GRID_PRODUCTS: Product[] = [
  {
    id: "paket-standar",
    slug: "bolen-cokelat",
    category: "standar",
    name: "BOLEN COKELAT",
    unitLabel: "Paket Standar • Box isi 6 pcs",
    price: 20000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat"],
    defaultFlavor: "Cokelat",
    hoverPills: ["DARK COKELAT", "PISANG MANIS"],
    description:
      "Isian pisang pilihan manis alami dibalut dark cokelat lumer di dalam kulit pastry tipis yang tidak gampang hancur.",
    note: "Pre-order H-1 • Box lock-system isi 6 pcs",
  },
  {
    id: "paket-standar",
    slug: "bolen-keju-cokelat",
    category: "standar",
    name: "BOLEN KEJU COKELAT",
    unitLabel: "Paket Standar • Box isi 6 pcs",
    price: 20000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Keju Cokelat"],
    defaultFlavor: "Keju Cokelat",
    hoverPills: ["KEJU PARUT", "COKELAT LUMER"],
    description:
      "Perpaduan gurihnya keju parut dengan manisnya cokelat lumer dan pisang matang. Varian favorit di setiap batch PO.",
    note: "Pre-order H-1 • Box lock-system isi 6 pcs",
  },
  {
    id: "paket-standar",
    slug: "bolen-keju-lumer",
    category: "standar",
    name: "BOLEN KEJU LUMER",
    unitLabel: "Paket Standar • Box isi 6 pcs",
    price: 20000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Keju Lumer"],
    defaultFlavor: "Keju Lumer",
    hoverPills: ["CREAMY CHEESE", "ZERO-CRUMBS"],
    description:
      "Khusus pecinta rasa gurih-creamy tanpa rasa enek. Pas sekali gigit buat camilan cepat di sela jadwal padat.",
    note: "Pre-order H-1 • Box lock-system isi 6 pcs",
  },
  {
    id: "paket-coffee-pairing",
    slug: "coffee-pairing-set",
    category: "kolaborasi",
    name: "COFFEE PAIRING SET",
    unitLabel: "Kolaborasi • Box isi 6 + Kopi",
    price: 47000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat", "Keju Cokelat", "Keju Lumer"],
    hoverPills: ["KOPI SUSU", "PAS BUAT KELAS"],
    description:
      "Satu set lengkap bolen mini isi 6 pcs bebas pilih varian ditambah es kopi susu yang praktis dibawa ke kampus.",
    note: "Pre-order H-1 • Slot batch terbatas",
  },
  {
    id: "paket-ice-cream-fusion",
    slug: "ice-cream-fusion-set",
    category: "kolaborasi",
    name: "ICE CREAM FUSION SET",
    unitLabel: "Kolaborasi • Box isi 6 + Es Krim",
    price: 47000,
    image: PRODUCT_IMAGE,
    gallery: [PRODUCT_IMAGE, HERO_IMAGE],
    flavors: ["Cokelat", "Keju Cokelat", "Keju Lumer"],
    hoverPills: ["HANGAT & DINGIN", "BATCH TERBATAS"],
    description:
      "Paket kolaborasi hangat & dingin: boks bolen mini isi 6 pcs dipasangkan dengan es krim pilihan untuk teman santai.",
    note: "Pre-order H-1 • Slot batch terbatas",
  },
];

const STORY_FRAMES: {
  src: string;
  alt: string;
  shape: "arch" | "rect";
  position: string;
}[] = [
    { src: HERO_IMAGE, alt: "Sajian bolen mini di meja bakery", shape: "rect", position: "object-left" },
    { src: PRODUCT_IMAGE, alt: "Detail topping keju cokelat bolen", shape: "arch", position: "object-center" },
    { src: HERO_IMAGE, alt: "Bolen mini siap teman ngopi", shape: "rect", position: "object-center" },
    { src: PRODUCT_IMAGE, alt: "Porsi bite-size dalam piring saji", shape: "arch", position: "object-bottom" },
    { src: HERO_IMAGE, alt: "Isian pisang cokelat lumer", shape: "rect", position: "object-right" },
  ];

const TESTIMONIALS = [
  {
    text: "Ukurannya pas sekali gigit, beneran nggak ninggalin remahan di laptop waktu lagi nugas di kelas.",
    author: "NADYA · SI",
    dark: true,
  },
  {
    text: "Boks lock-system-nya rapi banget, masuk totebag kuliah dari pagi sampai siang nggak penyok sama sekali.",
    author: "RAKA · HIMASI",
    dark: false,
  },
  {
    text: "Keju lumernya lembut, manisnya nggak bikin enek. Paling pas dipesan bareng paket kopi susu sebelum kelas pagi.",
    author: "ALYA · KAMPUS",
    dark: true,
  },
  {
    text: "Alurnya gampang tanpa harus bikin akun. Pesan H-1 lewat WA, besoknya tinggal ambil di titik temu.",
    author: "BIMA · SEM 5",
    dark: false,
  },
  {
    text: "Format mini isi 6 pcs bikin gampang sharing di ruang rapat organisasi tanpa repot cari piring atau sendok.",
    author: "SALSA · KREATIF",
    dark: true,
  },
];

const PILL_POSITIONS = [
  "top-[22%] left-[8%] -rotate-[12deg]",
  "top-[18%] right-[8%] rotate-[10deg]",
  "bottom-[24%] left-1/2 -translate-x-1/2 -rotate-[5deg]",
];

function formatRupiah(value: number) {
  return "Rp" + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function generateOrderId() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(100 + Math.random() * 900));
  return `BB-${mm}${dd}-${rand}`;
}

function formatWaMessage(params: {
  orderId: string;
  cart: CartItem[];
  name: string;
  wa: string;
  segment: string;
  point: string;
  notes: string;
  totalItems: number;
  subtotal: number;
}) {
  const lines = params.cart.map(
    (item, i) =>
      `${i + 1}. ${item.name} — Varian ${item.flavor} × ${item.qty} (${formatRupiah(
        item.price * item.qty
      )})`
  );

  const parts = [
    `Halo Admin Bolen Bites, saya mau pesan *${BATCH_LABEL}* (PO H-1):`,
    "",
    `Order ID: *${params.orderId}*`,
    `Nama: ${params.name.trim()}`,
    `No. WA: ${params.wa.trim()}`,
    `Segmen: ${params.segment}`,
    `Titik Antar: ${params.point.trim()}`,
    "",
    "*Detail Pesanan:*",
    ...lines,
    "",
    `*Total (${params.totalItems} box): ${formatRupiah(params.subtotal)}*`,
  ];

  if (params.notes.trim()) {
    parts.push(`Catatan: ${params.notes.trim()}`);
  }

  parts.push(
    "",
    "Mohon konfirmasi jadwal kirim & pembayaran QRIS/transfer. Terima kasih!"
  );
  return parts.join("\n");
}

function BagIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 8h12l1.2 12H4.8L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function HoverIngredientPills({
  pills,
  visible,
}: {
  pills: string[];
  visible: boolean;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-none absolute inset-0 bg-[#141414]/15"
        >
          {pills.slice(0, 3).map((pill, i) => (
            <motion.span
              key={pill}
              initial={{ opacity: 0, scale: 0.72, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.78, y: 6 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 24,
                delay: i * 0.045,
              }}
              className={`absolute whitespace-nowrap rounded-full bg-[#F99DE3] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white shadow-sm ${PILL_POSITIONS[i] || PILL_POSITIONS[0]
                }`}
            >
              {pill}
            </motion.span>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Hero parallax diisolasi agar useScroll selalu hidup & mati bareng <section ref={heroRef}>
function HeroParallaxSection() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroSmooth = useSpring(heroProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.35,
  });
  const heroImageY = useTransform(heroSmooth, [0, 1], [0, 110]);
  const heroImageScale = useTransform(heroSmooth, [0, 1], [1.02, 1.14]);
  const heroTitleY = useTransform(heroSmooth, [0, 1], [0, -140]);
  const heroTitleOpacity = useTransform(heroSmooth, [0, 0.75], [1, 0.15]);
  const badgeY = useTransform(heroSmooth, [0, 1], [0, -240]);
  const badgeRotate = useTransform(heroSmooth, [0, 1], [14, 115]);

  return (
    <section
      ref={heroRef}
      className="relative flex h-[100svh] min-h-[600px] w-full items-end overflow-hidden bg-[#231B16]"
    >
      <motion.img
        src={HERO_IMAGE}
        alt="Bolen Bites fresh baked"
        style={{ y: heroImageY, scale: heroImageScale }}
        className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/68 via-black/18 to-black/32"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 px-5 pb-10 pt-24 md:flex-row md:items-end md:px-10 md:pb-14">
        <motion.div
          style={{ y: heroTitleY, opacity: heroTitleOpacity }}
          className="max-w-5xl will-change-transform"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#0E7895] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white"
          >
            <span className="h-2 w-2 rounded-full bg-[#F99DE3]" />
            {BATCH_LABEL} Dibuka • PO H-1
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EDITORIAL_EASE }}
            className="font-display text-[13vw] leading-[0.88] uppercase tracking-[-0.03em] text-[#F9F7F1] sm:text-7xl lg:text-[108px]"
          >
            SEKALI GIGIT
            <br />
            BEBAS REMAHAN
          </motion.h1>
        </motion.div>

        <motion.a
          href="#bestsellers"
          style={{ y: badgeY, rotate: badgeRotate }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-[#F99DE3] text-center font-display text-sm uppercase leading-tight text-white shadow-xl will-change-transform md:h-44 md:w-44 md:text-lg"
        >
          <span>
            PESAN
            <br />
            SEKARANG
          </span>
        </motion.a>
      </div>
    </section>
  );
}

// Curved-arch section diisolasi agar useScroll selalu ter-hydrate bareng <section ref={archSectionRef}>
function CurvedArchSection({ onOpenDrawer }: { onOpenDrawer: () => void }) {
  const archSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: archProgress } = useScroll({
    target: archSectionRef,
    offset: ["start end", "end start"],
  });
  const archTextRotate = useTransform(archProgress, [0, 1], [-3, 3]);

  return (
    <section
      id="cara-po"
      ref={archSectionRef}
      className="mx-auto flex max-w-[1440px] flex-col items-center px-5 py-20 text-center md:px-10 md:py-28"
    >
      <div className="relative flex w-full max-w-[460px] flex-col items-center">
        <div className="relative w-full aspect-[1/1.02]">
          <motion.svg
            style={{ rotate: archTextRotate }}
            viewBox="0 0 480 490"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible will-change-transform"
            aria-hidden="true"
          >
            <defs>
              <path
                id="bolenArchTextPath"
                d="M 54,430 L 54,250 A 186,186 0 0,1 426,250 L 426,430"
              />
            </defs>
            <text
              fill="#0F1C20"
              className="font-display uppercase"
              fontSize="43"
              letterSpacing="2"
            >
              <textPath
                href="#bolenArchTextPath"
                startOffset="50%"
                textAnchor="middle"
              >
                BOLEN SEGAR PO H-1
              </textPath>
            </text>
          </motion.svg>

          <div className="absolute inset-x-[16.5%] top-[18%] bottom-[8%] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-[#E8E2D6]">
            <img
              src={HERO_IMAGE}
              alt="Bolen Bites dipanggang segar PO H-1"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="absolute bottom-[-2%] left-1/2 z-20 flex h-28 w-28 -translate-x-1/2 items-center justify-center rounded-full border-[4px] border-[#F99DE3] bg-[#F99DE3] font-display text-sm uppercase tracking-wide text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-white hover:text-[#0F1C20] md:h-36 md:w-36 md:text-lg cursor-pointer"
          >
            PESAN
          </button>
        </div>

        <FadeUpReveal className="mt-14 max-w-md space-y-4 text-xs leading-relaxed text-[#3B3732] md:text-sm">
          <p>
            Memesan Bolen Bites cukup 1 langkah: pilih paket favoritmu,
            lalu lengkapi nama, nomor WhatsApp, dan titik antar area kampus
            tanpa perlu membuat akun.
          </p>
          <p>
            Seluruh pesanan dipanggang sesuai batch dengan sistem{" "}
            <span className="font-bold text-[#0F1C20]">pre-order H-1</span>{" "}
            agar selalu segar sampai tanganmu dan meminimalkan sisa produksi.
          </p>
        </FadeUpReveal>
      </div>
    </section>
  );
}

// Footer diisolasi agar useScroll selalu ter-hydrate bareng <footer ref={footerRef}>
function SiteFooter({
  totalItems,
  batchInfoInput,
  onBatchInputChange,
  onBatchSubmit,
  onOpenDrawer,
  onResetLanding,
}: {
  totalItems: number;
  batchInfoInput: string;
  onBatchInputChange: (val: string) => void;
  onBatchSubmit: (e: React.FormEvent) => void;
  onOpenDrawer: () => void;
  onResetLanding: () => void;
}) {
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(footerProgress, [0, 1], [54, 0]);

  return (
    <footer
      id="kontak"
      ref={footerRef}
      className="w-full overflow-hidden bg-[#0E7895] px-5 pt-16 pb-7 text-[#F9F7F1] md:px-10"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 pb-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <h3 className="font-display text-lg uppercase tracking-wide">
            BOLEN BITES
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-[#F9F7F1]/90">
            Area Kampus Bandung
            <br />
            Pre-Order H-1 · Pengantaran Titik Temu
          </p>
          <p className="mt-3 text-xs font-semibold text-[#F9F7F1]">
            {BATCH_LABEL}: Dibuka
            <br />
            Verifikasi QRIS / Transfer via WhatsApp Admin
          </p>
        </div>

        <div className="md:col-span-2">
          <ul className="space-y-2 text-xs font-extrabold uppercase tracking-[0.06em]">
            <li>
              <a
                href="#bestsellers"
                onClick={onResetLanding}
                className="hover:opacity-75"
              >
                Bestsellers
              </a>
            </li>
            <li>
              <a
                href="#katalog"
                onClick={onResetLanding}
                className="hover:opacity-75"
              >
                Paket Box
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <ul className="space-y-2 text-xs font-extrabold uppercase tracking-[0.06em]">
            <li>
              <a
                href="#cara-po"
                onClick={onResetLanding}
                className="hover:opacity-75"
              >
                Cara PO H-1
              </a>
            </li>
            <li>
              <a
                href="#ulasan"
                onClick={onResetLanding}
                className="hover:opacity-75"
              >
                Ulasan
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenDrawer}
                className="uppercase hover:opacity-75 cursor-pointer"
              >
                Pesanan ({totalItems})
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="font-display text-lg uppercase tracking-wide">
            GABUNG INFO PO
          </h3>
          <form onSubmit={onBatchSubmit} className="mt-4 flex items-center gap-2">
            <input
              type="text"
              value={batchInfoInput}
              onChange={(e) => onBatchInputChange(e.target.value)}
              placeholder="NO. WA / EMAIL"
              className="w-full max-w-[230px] rounded-full bg-[#F99DE3] px-5 py-3 text-xs font-bold text-[#0F1C20] placeholder:text-white/95 outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#061B22] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.06em] text-white transition-transform hover:scale-105 cursor-pointer"
            >
              GABUNG
            </button>
          </form>
        </div>
      </div>

      <motion.div
        style={{ y: wordmarkY }}
        className="mx-auto max-w-[1440px] pb-6 pt-2 text-center will-change-transform"
      >
        <p className="font-display text-[12.5vw] leading-[0.82] uppercase tracking-[-0.03em] text-[#F9F7F1] select-none">
          BOLEN BITES
        </p>
      </motion.div>

      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 border-t border-white/20 pt-5 text-[11px] font-semibold text-[#F9F7F1]/90 md:flex-row">
        <span>Copyright 2026 | Bolen Bites</span>
        <span>Pre-Order H-1 • Area Kampus</span>
        <span>Zero-Crumbs Bakery MVP</span>
      </div>
    </footer>
  );
}

function ProductCard({
  product,
  index,
  variant,
  onAdd,
  onOpenDetail,
}: {
  product: Product;
  index: number;
  variant: "arch" | "clean";
  onAdd: (product: Product, flavor: string, qty: number) => void;
  onOpenDetail: (product: Product) => void;
}) {
  const [selectedFlavor, setSelectedFlavor] = useState(
    product.defaultFlavor || product.flavors[0]
  );
  const [qty, setQty] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAdd(product, selectedFlavor, qty);
    setJustAdded(true);
    setQty(1);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  const isArch = variant === "arch";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: EDITORIAL_EASE }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={
        isArch
          ? "flex flex-col rounded-t-[999px] rounded-b-[26px] border-[1.5px] border-[#0E7895] bg-[#F9F7F1] p-4 sm:p-5"
          : "flex flex-col"
      }
    >
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        aria-label={`Lihat detail ${product.name}`}
        className={`relative block aspect-square w-full overflow-hidden bg-[#E8E2D6] text-left cursor-pointer ${isArch ? "rounded-t-[999px] rounded-b-[14px]" : "rounded-[18px]"
          }`}
      >
        <img
          src={product.image}
          alt={product.name}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out ${hovered ? "scale-110" : "scale-100"
            }`}
        />
        <HoverIngredientPills pills={product.hoverPills} visible={hovered} />
      </button>

      <div className="mt-4 flex-1">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left font-display text-[18px] leading-tight uppercase tracking-[-0.01em] text-[#0F1C20] transition-opacity hover:opacity-70 cursor-pointer"
        >
          {product.name}
        </button>
        <p className="mt-1 text-xs font-medium text-[#524E48]">
          {product.unitLabel}
        </p>

        {product.flavors.length > 1 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.flavors.map((flavor) => {
              const active = selectedFlavor === flavor;
              return (
                <button
                  key={flavor}
                  type="button"
                  onClick={() => setSelectedFlavor(flavor)}
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${active
                    ? "border-[#0E7895] bg-[#0E7895] text-white"
                    : "border-[#0E7895]/30 bg-white text-[#0F1C20] hover:border-[#0E7895]"
                    }`}
                >
                  {flavor}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-base font-extrabold tabular-nums text-[#0F1C20]">
          {formatRupiah(product.price)}
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label={`Kurangi jumlah ${product.name}`}
            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E7895] text-base font-bold text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            −
          </button>
          <span className="w-5 text-center text-sm font-extrabold tabular-nums text-[#0F1C20]">
            {qty}
          </span>
          <button
            type="button"
            aria-label={`Tambah jumlah ${product.name}`}
            onClick={() => setQty((prev) => prev + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F99DE3] text-base font-bold text-[#0F1C20] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className={`mt-4 w-full rounded-full py-3 text-xs font-extrabold uppercase tracking-[0.07em] transition-colors cursor-pointer ${justAdded
          ? "bg-[#0E7895] text-white"
          : "bg-[#F99DE3] text-[#0F1C20] hover:bg-[#F586DA]"
          }`}
      >
        {justAdded ? "DITAMBAHKAN" : "TAMBAH KE PESANAN"}
      </button>
    </motion.article>
  );
}

function ProductDetailView({
  product,
  relatedProducts,
  onBack,
  onAdd,
  onSelectProduct,
}: {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAdd: (product: Product, flavor: string, qty: number) => void;
  onSelectProduct: (product: Product) => void;
}) {
  const [activeImage, setActiveImage] = useState(product.gallery[0] || product.image);
  const [selectedFlavor, setSelectedFlavor] = useState(
    product.defaultFlavor || product.flavors[0]
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setActiveImage(product.gallery[0] || product.image);
    setSelectedFlavor(product.defaultFlavor || product.flavors[0]);
    setQty(1);
    setAdded(false);
  }, [product]);

  const handleAdd = () => {
    onAdd(product, selectedFlavor, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.div
      key={product.slug}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
      className="min-h-screen bg-[#F9F7F1] pt-24 pb-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <button
          type="button"
          onClick={onBack}
          className="mb-8 inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#061B22]/25 bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.06em] text-[#061B22] transition-colors hover:border-[#061B22] hover:bg-[#061B22] hover:text-white cursor-pointer"
        >
          ← Kembali ke Menu
        </button>

        {/* Layout Split ala Bernice Detail Page */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kiri: Foto Utama + Thumbnail Vertikal */}
          <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
            <div className="flex flex-row gap-3 sm:w-24 sm:flex-col">
              {product.gallery.map((imgUrl, idx) => {
                const isActive = activeImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-square w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer sm:w-full ${isActive
                      ? "border-[#0E7895] ring-2 ring-[#0E7895]/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            <div className="relative aspect-[4/4.1] flex-1 overflow-hidden rounded-[26px] bg-[#E8E2D6]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={activeImage}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>

          {/* Kanan: Detail Produk + Pill + Qty + Add to Cart */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: EDITORIAL_EASE }}
              className="font-display text-3xl leading-[0.98] uppercase tracking-[-0.02em] text-[#0F1C20] sm:text-5xl"
            >
              {product.name}
            </motion.h1>

            <p className="mt-3 text-sm font-semibold text-[#524E48]">
              {product.unitLabel} •{" "}
              <span className="font-extrabold text-[#0F1C20]">
                {formatRupiah(product.price)}
              </span>
            </p>

            {/* Pink Ingredient / Feature Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {product.hoverPills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-[#F99DE3] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#0F1C20]"
                >
                  {pill}
                </span>
              ))}
            </div>

            <p className="mt-6 text-sm leading-relaxed text-[#3B3732]">
              {product.description}
            </p>

            {/* Varian Rasa */}
            <div className="mt-6">
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0E7895]">
                Pilih Varian Rasa
              </p>
              <div className="flex flex-wrap gap-2">
                {product.flavors.map((flavor) => {
                  const active = selectedFlavor === flavor;
                  return (
                    <button
                      key={flavor}
                      type="button"
                      onClick={() => setSelectedFlavor(flavor)}
                      className={`rounded-full border-[1.5px] px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer ${active
                        ? "border-[#0E7895] bg-[#0E7895] text-white"
                        : "border-[#0E7895]/30 bg-white text-[#0F1C20] hover:border-[#0E7895]"
                        }`}
                    >
                      {flavor}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-5 text-xs font-semibold text-[#0E7895]">
              {product.note}
            </p>

            {/* Quantity */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#0F1C20]">
                Quantity:
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E7895] text-lg font-bold text-white transition-transform hover:scale-105 cursor-pointer"
                >
                  −
                </button>
                <span className="w-6 text-center text-base font-extrabold tabular-nums text-[#0F1C20]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => prev + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F99DE3] text-lg font-bold text-[#0F1C20] transition-transform hover:scale-105 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`mt-6 w-full rounded-full py-4 text-xs font-extrabold uppercase tracking-[0.08em] transition-all cursor-pointer ${added
                ? "bg-[#0E7895] text-white"
                : "bg-[#F99DE3] text-[#0F1C20] hover:bg-[#F586DA] active:scale-[0.99]"
                }`}
            >
              {added
                ? "BERHASIL DITAMBAHKAN"
                : `ADD TO CART • ${formatRupiah(product.price * qty)}`}
            </button>

            {/* 3 Mini Highlights */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#0E7895]/20 pt-6 text-center">
              {[
                { label: "ZERO-CRUMBS", sub: "Ukuran ±3×3 cm" },
                { label: "LOCK-SYSTEM", sub: "Boks anti penyok" },
                { label: "FRESH PO H-1", sub: "Tanpa stok lama" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="font-display text-[11px] uppercase tracking-wide text-[#0F1C20]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#524E48]">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products Row */}
        <section className="mt-24 border-t border-[#0E7895]/20 pt-14">
          <h2 className="mb-8 font-display text-2xl uppercase tracking-[-0.01em] text-[#0F1C20] md:text-3xl">
            MENU LAINNYA
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {relatedProducts.slice(0, 3).map((rel, idx) => (
              <ProductCard
                key={rel.slug}
                product={rel}
                index={idx}
                variant="clean"
                onAdd={onAdd}
                onOpenDetail={onSelectProduct}
              />
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

export default function OrderCatalogClient() {
  const [scrolled, setScrolled] = useState(false);
  const [catalogTab, setCatalogTab] = useState<CatalogTab>("standar");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<"form" | "preview">("form");
  const [toast, setToast] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerWa, setCustomerWa] = useState("");
  const [deliveryPoint, setDeliveryPoint] = useState("");
  const [segmentType, setSegmentType] = useState("Mahasiswa / Area Kampus");
  const [orderNotes, setOrderNotes] = useState("");
  const [batchInfoInput, setBatchInfoInput] = useState("");
  const [formErrors, setFormErrors] = useState<{
    cart?: string;
    name?: string;
    wa?: string;
    point?: string;
  }>({});

  const [orderId, setOrderId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{
    type: "success" | "fallback";
    text: string;
    waUrl: string;
  } | null>(null);

  // Testimonial infinite auto-scroll + seamless 2-way drag
  const marqueeViewportRef = useRef<HTMLDivElement>(null);
  const marqueeSetRef = useRef<HTMLDivElement>(null);
  const [isDraggingQuote, setIsDraggingQuote] = useState(false);
  const [isPausedQuote, setIsPausedQuote] = useState(false);
  const quoteMotionRef = useRef({
    offset: 0,
    setWidth: 0,
    isPointerDown: false,
    pointerId: -1,
    startX: 0,
    dragStartOffset: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<SavedUser>;
      if (saved.name) setCustomerName(saved.name);
      if (saved.wa) setCustomerWa(saved.wa);
      if (saved.point) setDeliveryPoint(saved.point);
      if (saved.segment) setSegmentType(saved.segment);
    } catch {
      // Abaikan jika JSON localStorage tidak valid
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  // Continuous auto-scroll loop for testimonials
  useEffect(() => {
    if (selectedProduct) return;
    const viewport = marqueeViewportRef.current;
    const firstSet = marqueeSetRef.current;
    if (!viewport || !firstSet) return;

    const measure = () => {
      const gap = 24;
      quoteMotionRef.current.setWidth = firstSet.offsetWidth + gap;
    };
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(firstSet);

    const wrapOffset = (val: number, width: number) => {
      if (width <= 0) return 0;
      const mod = val % width;
      return mod > 0 ? mod - width : mod;
    };

    const applyTransform = () => {
      const { offset, setWidth } = quoteMotionRef.current;
      const wrapped = wrapOffset(offset, setWidth);
      quoteMotionRef.current.offset = wrapped;
      viewport.style.transform = `translate3d(${wrapped}px, 0, 0)`;
    };

    let rafId = 0;
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const state = quoteMotionRef.current;
      if (!state.lastTime) state.lastTime = now;
      const dt = Math.min((now - state.lastTime) / 1000, 0.05);
      state.lastTime = now;

      if (!state.isPointerDown && !isPausedQuote && state.setWidth > 0) {
        state.offset -= speedPxPerSec * dt;
        applyTransform();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [isPausedQuote, selectedProduct]);

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseProduct = () => {
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const nudgeTestimonials = (dir: "left" | "right") => {
    const viewport = marqueeViewportRef.current;
    const state = quoteMotionRef.current;
    if (!viewport || state.setWidth <= 0) return;
    const step = 360;
    state.offset += dir === "left" ? step : -step;
    const mod = state.offset % state.setWidth;
    state.offset = mod > 0 ? mod - state.setWidth : mod;
    viewport.style.transform = `translate3d(${state.offset}px, 0, 0)`;
  };

  const handleQuotePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const viewport = marqueeViewportRef.current;
    if (!viewport) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    quoteMotionRef.current.isPointerDown = true;
    quoteMotionRef.current.pointerId = e.pointerId;
    quoteMotionRef.current.startX = e.clientX;
    quoteMotionRef.current.dragStartOffset = quoteMotionRef.current.offset;
    setIsDraggingQuote(true);
  };

  const handleQuotePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = quoteMotionRef.current;
    const viewport = marqueeViewportRef.current;
    if (!state.isPointerDown || state.pointerId !== e.pointerId || !viewport) return;
    const dx = e.clientX - state.startX;
    let next = state.dragStartOffset + dx;
    if (state.setWidth > 0) {
      const mod = next % state.setWidth;
      next = mod > 0 ? mod - state.setWidth : mod;
    }
    state.offset = next;
    viewport.style.transform = `translate3d(${next}px, 0, 0)`;
  };

  const handleQuotePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (quoteMotionRef.current.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    quoteMotionRef.current.isPointerDown = false;
    quoteMotionRef.current.pointerId = -1;
    quoteMotionRef.current.lastTime = 0;
    setIsDraggingQuote(false);
  };

  const filteredGridProducts = useMemo(
    () => GRID_PRODUCTS.filter((p) => p.category === catalogTab),
    [catalogTab]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return [...FEATURED_PRODUCTS, ...GRID_PRODUCTS].filter(
      (p) => p.slug !== selectedProduct.slug
    );
  }, [selectedProduct]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2400);
  };

  const handleAddToCart = (product: Product, flavor: string, qty: number) => {
    const key = `${product.id}__${flavor}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          flavor,
          price: product.price,
          qty,
          unitLabel: product.unitLabel,
          image: product.image,
        },
      ];
    });
    setDrawerStep("form");
    setSyncNotice(null);
    setFormErrors((prev) => ({ ...prev, cart: undefined }));
    showToast(`${qty}× ${product.name} (${flavor}) masuk keranjang`);
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
    setDrawerStep("form");
    setSyncNotice(null);
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    setDrawerStep("form");
    setSyncNotice(null);
  };

  const waMessagePreview = useMemo(() => {
    if (!orderId || cart.length === 0) return "";
    return formatWaMessage({
      orderId,
      cart,
      name: customerName,
      wa: customerWa,
      segment: segmentType,
      point: deliveryPoint,
      notes: orderNotes,
      totalItems,
      subtotal,
    });
  }, [
    orderId,
    cart,
    customerName,
    customerWa,
    segmentType,
    deliveryPoint,
    orderNotes,
    totalItems,
    subtotal,
  ]);

  const handleProceedToPreview = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: typeof formErrors = {};

    if (cart.length === 0) errors.cart = "Pilih minimal 1 paket dulu di menu.";
    if (!customerName.trim()) errors.name = "Nama wajib diisi.";
    if (!customerWa.trim() || customerWa.replace(/\D/g, "").length < 9) {
      errors.wa = "Masukkan nomor WhatsApp yang valid.";
    }
    if (!deliveryPoint.trim()) {
      errors.point = "Titik antar area kampus wajib diisi.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const payload: SavedUser = {
        name: customerName.trim(),
        wa: customerWa.trim(),
        point: deliveryPoint.trim(),
        segment: segmentType,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Abaikan jika browser memblokir storage
    }

    if (!orderId) setOrderId(generateOrderId());
    setSyncNotice(null);
    setDrawerStep("preview");
  };

  const handleSendToWhatsApp = async () => {
    const finalOrderId = orderId || generateOrderId();
    if (!orderId) setOrderId(finalOrderId);

    const message = formatWaMessage({
      orderId: finalOrderId,
      cart,
      name: customerName,
      wa: customerWa,
      segment: segmentType,
      point: deliveryPoint,
      notes: orderNotes,
      totalItems,
      subtotal,
    });
    const waUrl = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;

    setIsSubmitting(true);
    let syncStatus: "SYNC_SUCCESS" | "FALLBACK_WA" = "FALLBACK_WA";

    if (GAS_WEBHOOK_URL) {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);

      try {
        const res = await fetch(GAS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          signal: controller.signal,
          body: JSON.stringify({
            Order_ID: finalOrderId,
            Timestamp: new Date().toISOString(),
            Batch_PO: BATCH_LABEL,
            Customer_Name: customerName.trim(),
            Customer_WA: customerWa.trim(),
            Segment_Type: segmentType,
            Items_JSON: JSON.stringify(cart),
            Total_Box: totalItems,
            Total_Price: subtotal,
            Delivery_Note: orderNotes.trim()
              ? `${deliveryPoint.trim()} | ${orderNotes.trim()}`
              : deliveryPoint.trim(),
            Sync_Status: "SYNC_SUCCESS",
            Status_Order: "PENDING_WA",
          }),
        });
        window.clearTimeout(timeoutId);
        if (res.ok) syncStatus = "SYNC_SUCCESS";
      } catch {
        window.clearTimeout(timeoutId);
        syncStatus = "FALLBACK_WA";
      }
    }

    setIsSubmitting(false);

    setSyncNotice(
      syncStatus === "SYNC_SUCCESS"
        ? {
          type: "success",
          text: "Pesanan tercatat di Orders_Pilot. Mengarahkan ke WhatsApp...",
          waUrl,
        }
        : {
          type: "fallback",
          text: "Pencatatan cadangan aktif (FALLBACK_WA). Mengarahkan langsung ke WhatsApp agar pesanan aman.",
          waUrl,
        }
    );

    window.setTimeout(() => {
      window.location.href = waUrl;
    }, 650);
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchInfoInput.trim()) return;
    showToast("Kontak dicatat untuk info Batch PO berikutnya.");
    setBatchInfoInput("");
  };

  const headerSolid = scrolled || Boolean(selectedProduct);

  return (
    <MotionRoot>
      <ScrollProgressBar />

      {/* Header Transparan di Hero -> Putih Solid saat Scroll atau di Halaman Detail */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${headerSolid
          ? "bg-[#F9F7F1]/95 py-3.5 text-[#0F1C20] shadow-[0_1px_0_0_rgba(14,120,149,0.16)] backdrop-blur-sm"
          : "bg-transparent py-5 text-white"
          }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 md:px-10">
          <button
            type="button"
            onClick={handleCloseProduct}
            className="font-display text-xl uppercase tracking-[-0.02em] md:text-2xl cursor-pointer"
          >
            BOLEN BITES
          </button>

          <nav className="hidden items-center gap-7 text-xs font-extrabold uppercase tracking-[0.06em] md:flex">
            <a
              href="#bestsellers"
              onClick={() => setSelectedProduct(null)}
              className="transition-opacity hover:opacity-70"
            >
              Bestsellers
            </a>
            <a
              href="#katalog"
              onClick={() => setSelectedProduct(null)}
              className="transition-opacity hover:opacity-70"
            >
              Paket Box
            </a>
            <a
              href="#ulasan"
              onClick={() => setSelectedProduct(null)}
              className="transition-opacity hover:opacity-70"
            >
              Ulasan
            </a>
            <a
              href="#cara-po"
              onClick={() => setSelectedProduct(null)}
              className="transition-opacity hover:opacity-70"
            >
              Cara PO
            </a>
            <a href="#kontak" className="transition-opacity hover:opacity-70">
              Kontak
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Buka keranjang (${totalItems} item)`}
            className="relative flex items-center justify-center rounded-full p-2 transition-transform hover:scale-105 cursor-pointer"
          >
            <BagIcon className="h-5 w-5" />
            <span
              className={`absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-extrabold tabular-nums ${totalItems > 0
                ? "bg-[#F99DE3] text-[#0F1C20]"
                : headerSolid
                  ? "bg-[#0F1C20] text-white"
                  : "bg-white text-[#0F1C20]"
                }`}
            >
              {totalItems}
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {selectedProduct ? (
          <ProductDetailView
            key={selectedProduct.slug}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            onBack={handleCloseProduct}
            onAdd={handleAddToCart}
            onSelectProduct={handleOpenProduct}
          />
        ) : (
          <motion.main
            key="landing"
            id="top"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {/* 1. Full-Screen Photo Hero (100svh + Smooth 3-Layer Parallax) */}
            <HeroParallaxSection />

            {/* 2. Split Teal Editorial Intro */}
            <section className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-8 px-5 py-16 md:grid-cols-12 md:gap-12 md:px-10 md:py-24">
              <FadeUpReveal className="md:col-span-7">
                <h2 className="font-display text-3xl leading-[1.04] uppercase tracking-[-0.02em] text-[#0E7895] sm:text-4xl lg:text-[50px]">
                  CAMILAN YANG RAPI, LEMBUT, DAN NGGAK BIKIN REPOT.
                </h2>
              </FadeUpReveal>

              <FadeUpReveal delay={0.1} className="md:col-span-5">
                <p className="max-w-md text-sm leading-relaxed text-[#0E7895] md:text-[15px]">
                  Bolen Bites hadir dengan ukuran pas ±3×3 cm dalam boks{" "}
                  <span className="font-bold">lock-system</span> agar aman masuk
                  tas kuliah tanpa remahan berceceran. Dipanggang segar sesuai
                  pesanan pre-order H-1 khusus area kampus Bandung.
                </p>
              </FadeUpReveal>
            </section>

            {/* 3. Arch Product Cards di Depan Diagonal "BESTSELLERS" */}
            <section
              id="bestsellers"
              className="relative w-full overflow-hidden bg-[#F9F7F1] py-16 md:py-24"
            >
              <DiagonalBestsellersBackdrop word="BESTSELLERS" />

              <div className="relative z-10 mx-auto max-w-[1360px] px-5 md:px-10">
                <div className="grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-8">
                  {FEATURED_PRODUCTS.map((product, index) => (
                    <ProductCard
                      key={product.slug}
                      product={product}
                      index={index}
                      variant="arch"
                      onAdd={handleAddToCart}
                      onOpenDetail={handleOpenProduct}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Headline Besar + Mixed-Shape Story Photo Strip */}
            <section className="w-full overflow-x-clip bg-[#F9F7F1] pt-16 pb-10 md:pt-24 md:pb-14">
              <div className="mx-auto mb-10 max-w-[1440px] px-5 md:px-10">
                <FadeUpReveal>
                  <h2 className="font-display text-4xl leading-[0.98] uppercase tracking-[-0.025em] text-[#0F1C20] sm:text-5xl lg:text-[66px]">
                    FRESH BAKED <br></br>SETIAP BATCH PO H-1
                  </h2>
                </FadeUpReveal>
              </div>

              <StoryPhotoStrip frames={STORY_FRAMES} />
            </section>

            {/* 5. Category Pill Toggle + Clean Borderless 3-Column Product Grid */}
            <section id="katalog" className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-20">
              <div className="mb-10 flex flex-wrap items-center gap-3">
                {(
                  [
                    { key: "standar", label: "PAKET STANDAR" },
                    { key: "kolaborasi", label: "KOLABORASI" },
                  ] as { key: CatalogTab; label: string }[]
                ).map((tab) => {
                  const active = catalogTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCatalogTab(tab.key)}
                      className={`rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-[0.06em] transition-colors cursor-pointer ${active
                        ? "bg-[#061B22] text-white"
                        : "border-[1.5px] border-[#F99DE3] bg-[#FDF0FA] text-[#0F1C20] hover:bg-[#F99DE3]/40"
                        }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <motion.div
                layout
                className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {filteredGridProducts.map((product, index) => (
                    <ProductCard
                      key={product.slug}
                      product={product}
                      index={index}
                      variant="clean"
                      onAdd={handleAddToCart}
                      onOpenDetail={handleOpenProduct}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            </section>

            {/* 6. Testimonials Infinite Auto-Scroll + 2-Way Drag Carousel */}
            <section id="ulasan" className="w-full overflow-x-clip py-16 md:py-20">
              <div className="mx-auto mb-7 flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 md:px-10">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Geser ulasan ke kiri"
                    onClick={() => nudgeTestimonials("left")}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[#061B22] text-base font-bold text-[#061B22] transition-colors hover:bg-[#061B22] hover:text-white cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Geser ulasan ke kanan"
                    onClick={() => nudgeTestimonials("right")}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#061B22] text-base font-bold text-white transition-transform hover:scale-105 cursor-pointer"
                  >
                    →
                  </button>
                </div>

                <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#0F1C20]">
                  CERITA PELANGGAN
                </span>
              </div>

              <div
                onPointerDown={handleQuotePointerDown}
                onPointerMove={handleQuotePointerMove}
                onPointerUp={handleQuotePointerEnd}
                onPointerCancel={handleQuotePointerEnd}
                onMouseEnter={() => setIsPausedQuote(true)}
                onMouseLeave={() => {
                  if (!quoteMotionRef.current.isPointerDown) setIsPausedQuote(false);
                }}
                className={`w-full overflow-hidden px-5 pb-4 select-none touch-pan-y md:px-10 ${isDraggingQuote ? "cursor-grabbing" : "cursor-grab"
                  }`}
              >
                <div
                  ref={marqueeViewportRef}
                  className="flex w-max gap-6 will-change-transform"
                >
                  {[0, 1].map((loopIndex) => (
                    <div
                      key={loopIndex}
                      ref={loopIndex === 0 ? marqueeSetRef : undefined}
                      aria-hidden={loopIndex === 1}
                      className="flex shrink-0 gap-6"
                    >
                      {TESTIMONIALS.map((item, idx) => (
                        <figure
                          key={`${loopIndex}-${idx}`}
                          className={`flex min-h-[290px] w-[300px] shrink-0 flex-col justify-between rounded-[26px] p-7 text-white md:w-[370px] ${item.dark ? "bg-[#061B22]" : "bg-[#0E7895]"
                            }`}
                        >
                          <div>
                            <span className="font-display text-5xl leading-none text-white/95">
                              “
                            </span>
                            <blockquote className="mt-2 text-sm leading-relaxed text-white/95 md:text-[15px]">
                              {item.text}
                            </blockquote>
                          </div>
                          <figcaption className="mt-8 font-display text-2xl uppercase tracking-wide text-white md:text-3xl">
                            {item.author}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 7. Signature Curved-Text Arch Photo + Circular Pink "PESAN" Button */}
            <CurvedArchSection onOpenDrawer={() => setDrawerOpen(true)} />

            {/* 8. Floating Rounded Teal Newsletter / Batch Card */}
            <section className="mx-auto max-w-[1040px] px-5 pb-20 md:px-10 md:pb-24">
              <FadeUpReveal className="rounded-[28px] bg-[#0E7895] px-6 py-14 text-center text-white md:px-12 md:py-16">
                <h2 className="font-display text-3xl uppercase tracking-[-0.01em] md:text-5xl">
                  INFO BATCH PO BARU
                </h2>
                <p className="mx-auto mt-3 max-w-md text-xs text-white/90 md:text-sm">
                  Tinggalkan nomor WhatsApp atau email untuk mendapat jadwal buka
                  Batch PO berikutnya lebih awal.
                </p>
                <form
                  onSubmit={handleBatchSubmit}
                  className="mx-auto mt-7 flex max-w-md flex-col items-center justify-center gap-3 sm:flex-row"
                >
                  <input
                    type="text"
                    value={batchInfoInput}
                    onChange={(e) => setBatchInfoInput(e.target.value)}
                    placeholder="EMAIL ATAU NO. WA"
                    className="w-full rounded-full bg-[#F99DE3] px-6 py-3.5 text-xs font-bold text-[#0F1C20] placeholder:text-white/95 outline-none focus:ring-2 focus:ring-white"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-[#061B22] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.06em] text-white transition-transform hover:scale-105 cursor-pointer"
                  >
                    GABUNG
                  </button>
                </form>
              </FadeUpReveal>
            </section>
          </motion.main>
        )}
      </AnimatePresence>

      {/* 9. Full-Width Teal Footer + Giant Edge-to-Edge Wordmark */}
      <SiteFooter
        totalItems={totalItems}
        batchInfoInput={batchInfoInput}
        onBatchInputChange={setBatchInfoInput}
        onBatchSubmit={handleBatchSubmit}
        onOpenDrawer={() => setDrawerOpen(true)}
        onResetLanding={() => setSelectedProduct(null)}
      />

      {/* Compact Floating Cart Pill */}
      <AnimatePresence>
        {totalItems > 0 && !drawerOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={() => setDrawerOpen(true)}
            className="fixed right-5 bottom-5 z-40 flex items-center gap-3 rounded-full border-[1.5px] border-[#0E7895] bg-[#061B22] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.06em] text-white shadow-xl transition-transform hover:scale-105 cursor-pointer"
          >
            <span>{totalItems} Box</span>
            <span className="h-1 w-1 rounded-full bg-[#F99DE3]" />
            <span className="tabular-nums">{formatRupiah(subtotal)}</span>
            <span className="rounded-full bg-[#F99DE3] px-3 py-1 text-[10px] text-[#0F1C20]">
              CHECKOUT
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.22 }}
            className="fixed top-20 right-5 z-50 rounded-full border-[1.5px] border-[#0E7895] bg-white px-5 py-2.5 text-xs font-bold text-[#0F1C20] shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Over Cart & Checkout Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/45"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Keranjang dan Checkout Bolen Bites"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 330, damping: 34 }}
              className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-[430px] flex-col bg-white text-[#0F1C20] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b-[1.5px] border-[#0E7895] px-6 py-5">
                <h2 className="font-display text-lg uppercase tracking-wide text-[#0F1C20]">
                  {drawerStep === "form" ? "CART" : "KONFIRMASI WA"}
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup keranjang"
                  className="text-2xl leading-none text-[#0F1C20] transition-opacity hover:opacity-60 cursor-pointer"
                >
                  ×
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {drawerStep === "form" ? (
                  <>
                    {cart.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#0E7895]/40 py-14 text-center">
                        <p className="font-display text-lg uppercase text-[#0F1C20]">
                          Keranjang Kosong
                        </p>
                        <p className="mt-1.5 text-xs text-[#524E48]">
                          Pilih paket box dan varian rasa di katalog dulu.
                        </p>
                        <a
                          href="#bestsellers"
                          onClick={() => {
                            setSelectedProduct(null);
                            setDrawerOpen(false);
                          }}
                          className="mt-5 inline-block rounded-full bg-[#F99DE3] px-6 py-2.5 text-xs font-extrabold uppercase text-[#0F1C20]"
                        >
                          LIHAT MENU
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {cart.map((item) => (
                          <div key={item.key} className="flex items-start gap-4">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-16 w-16 shrink-0 rounded-xl bg-[#E8E2D6] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-[13px] leading-snug uppercase text-[#0F1C20]">
                                {item.name}
                              </h3>
                              <p className="text-[11px] font-medium text-[#524E48]">
                                {item.flavor} • {formatRupiah(item.price)}
                              </p>

                              <div className="mt-2.5 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <button
                                    type="button"
                                    aria-label={`Kurangi ${item.name}`}
                                    onClick={() => handleUpdateCartQty(item.key, -1)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0E7895] text-sm font-bold text-white cursor-pointer"
                                  >
                                    −
                                  </button>
                                  <span className="w-4 text-center text-xs font-extrabold tabular-nums">
                                    {item.qty}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Tambah ${item.name}`}
                                    onClick={() => handleUpdateCartQty(item.key, 1)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F99DE3] text-sm font-bold text-[#0F1C20] cursor-pointer"
                                  >
                                    +
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveCartItem(item.key)}
                                  className="text-xs font-semibold text-[#0F1C20] underline-offset-2 hover:underline cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {formErrors.cart && (
                      <p className="mt-3 text-xs font-bold text-[#B3261E]">{formErrors.cart}</p>
                    )}

                    <form
                      id="checkout-form"
                      onSubmit={handleProceedToPreview}
                      className="mt-7 space-y-3.5 border-t border-[#0E7895]/20 pt-5"
                    >
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0E7895]">
                        Data Pengantaran PO H-1
                      </p>

                      <div>
                        <label
                          htmlFor="cust-name"
                          className="mb-1 block text-[11px] font-bold text-[#3B3732]"
                        >
                          Nama Lengkap *
                        </label>
                        <input
                          id="cust-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            setFormErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          placeholder="Contoh: Firdaus"
                          className="w-full rounded-xl border border-[#0E7895]/30 bg-[#F9F7F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0E7895]"
                        />
                        {formErrors.name && (
                          <p className="mt-1 text-xs font-semibold text-[#B3261E]">
                            {formErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="cust-wa"
                          className="mb-1 block text-[11px] font-bold text-[#3B3732]"
                        >
                          No. WhatsApp *
                        </label>
                        <input
                          id="cust-wa"
                          type="tel"
                          value={customerWa}
                          onChange={(e) => {
                            setCustomerWa(e.target.value);
                            setFormErrors((prev) => ({ ...prev, wa: undefined }));
                          }}
                          placeholder="0812xxxxxxxx"
                          className="w-full rounded-xl border border-[#0E7895]/30 bg-[#F9F7F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0E7895]"
                        />
                        {formErrors.wa && (
                          <p className="mt-1 text-xs font-semibold text-[#B3261E]">
                            {formErrors.wa}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="cust-segment"
                          className="mb-1 block text-[11px] font-bold text-[#3B3732]"
                        >
                          Segmen Pembeli
                        </label>
                        <select
                          id="cust-segment"
                          value={segmentType}
                          onChange={(e) => setSegmentType(e.target.value)}
                          className="w-full rounded-xl border border-[#0E7895]/30 bg-[#F9F7F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0E7895]"
                        >
                          <option value="Mahasiswa / Area Kampus">
                            Mahasiswa / Area Kampus
                          </option>
                          <option value="Organisasi / Event">Organisasi / Event</option>
                          <option value="Umum / Komunitas">Umum / Komunitas</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="cust-point"
                          className="mb-1 block text-[11px] font-bold text-[#3B3732]"
                        >
                          Titik Antar Area Kampus *
                        </label>
                        <input
                          id="cust-point"
                          type="text"
                          value={deliveryPoint}
                          onChange={(e) => {
                            setDeliveryPoint(e.target.value);
                            setFormErrors((prev) => ({ ...prev, point: undefined }));
                          }}
                          placeholder="Contoh: Lobby Gedung Utama / Kantin"
                          className="w-full rounded-xl border border-[#0E7895]/30 bg-[#F9F7F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0E7895]"
                        />
                        {formErrors.point && (
                          <p className="mt-1 text-xs font-semibold text-[#B3261E]">
                            {formErrors.point}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="cust-notes"
                          className="mb-1 block text-[11px] font-bold text-[#3B3732]"
                        >
                          Catatan Tambahan (Opsional)
                        </label>
                        <textarea
                          id="cust-notes"
                          rows={2}
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Contoh: Jam ambil pukul 12.00"
                          className="w-full rounded-xl border border-[#0E7895]/30 bg-[#F9F7F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0E7895]"
                        />
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-full border border-[#0E7895] bg-[#0E7895]/10 px-4 py-2 text-xs font-bold text-[#0E7895]">
                      <span>ORDER ID</span>
                      <span className="font-mono">{orderId}</span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#524E48]">
                      Cek kembali ringkasan pesanan di bawah sebelum diarahkan ke WhatsApp Admin.
                    </p>

                    <pre className="whitespace-pre-wrap rounded-2xl border border-[#0E7895]/30 bg-[#F9F7F1] p-4 font-sans text-xs leading-relaxed text-[#0F1C20]">
                      {waMessagePreview}
                    </pre>

                    {syncNotice && (
                      <div
                        className={`rounded-2xl border px-4 py-3 text-xs leading-relaxed ${syncNotice.type === "success"
                          ? "border-[#0E7895] bg-[#0E7895]/10 text-[#0B5A70]"
                          : "border-[#F99DE3] bg-[#F99DE3]/20 text-[#0F1C20]"
                          }`}
                      >
                        <p className="font-semibold">{syncNotice.text}</p>
                        <a
                          href={syncNotice.waUrl}
                          className="mt-1.5 inline-block font-extrabold underline underline-offset-4"
                        >
                          Klik di sini jika WhatsApp belum terbuka
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-white px-6 pb-6 pt-3">
                {drawerStep === "form" ? (
                  <button
                    type="submit"
                    form="checkout-form"
                    className="w-full rounded-full bg-[#F99DE3] py-3.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#0F1C20] transition-colors hover:bg-[#F586DA] cursor-pointer"
                  >
                    CHECKOUT • {formatRupiah(subtotal)}
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleSendToWhatsApp}
                      className="w-full rounded-full bg-[#F99DE3] py-3.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#0F1C20] transition-colors hover:bg-[#F586DA] disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting
                        ? "MENYIMPAN PESANAN..."
                        : `LANJUT KE WHATSAPP • ${formatRupiah(subtotal)}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerStep("form");
                        setSyncNotice(null);
                      }}
                      className="w-full rounded-full border-[1.5px] border-[#0E7895] py-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#0E7895] transition-colors hover:bg-[#0E7895] hover:text-white cursor-pointer"
                    >
                      UBAH PESANAN
                    </button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </MotionRoot>
  );
}