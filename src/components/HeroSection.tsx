"use client";

import Image from "next/image";
import { FadeUpReveal, HeroParallax } from "./MotionPrimitives";

export function HeroSection() {
  return (
    <section id="top" className="px-4 pt-4 pb-8">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-[8px] bg-[#EBF5EE] px-3 py-1.5 text-xs font-bold tracking-tight text-[#206A3E]">
          PO Batch 1: Dibuka
        </span>
        <span className="text-xs font-medium text-[#6E655E]">
          Antar Area Kampus • PO H-1
        </span>
      </div>

      <HeroParallax className="rounded-[16px] border border-[#EAE3D8] bg-[#EAE0D2]">
        <div className="relative h-[380px] w-full">
          <Image
            src="/images/hero-bolen.svg"
            alt="Placeholder editorial Bolen Mini-Bites ukuran 3x3 cm"
            width={800}
            height={920}
            priority
            unoptimized
            className="h-full w-full object-cover scale-[1.07] block"
          />

          <span className="absolute top-3 right-3 rounded-[8px] bg-[#231F1D] px-2.5 py-1 text-[11px] font-semibold text-[#FAF7F2]">
            Placeholder Foto • Siap Foto Asli
          </span>

          <div
            className="absolute inset-x-0 bottom-0 px-4 pt-16 pb-5"
            style={{
              background:
                "linear-gradient(to top, rgba(35,31,29,0.94) 0%, rgba(35,31,29,0.68) 55%, rgba(35,31,29,0.08) 100%)",
            }}
          >
            <h1 className="font-display text-[clamp(1.7rem,7vw,2.15rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              Bolen Mini-Bites: Sekali Gigit, Bebas Remahan
            </h1>
          </div>
        </div>
      </HeroParallax>

      <FadeUpReveal className="mt-6">
        <h2 className="font-display text-[clamp(1.25rem,5vw,1.5rem)] font-semibold leading-[1.24] tracking-[-0.02em] text-[#231F1D]">
          Ukuran ±3×3 cm zero-crumbs dalam boks lock-system, dipanggang fresh setiap jadwal PO H-1.
        </h2>

        <p className="mt-2.5 text-[15px] leading-[1.6] text-[#6E655E]">
          Dibuat seukuran satu suapan agar praktis dinikmati di sela kelas atau kegiatan kampus tanpa remah berjatuhan.
        </p>

        <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-[#EAE3D8] py-3">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#6E655E]">
              Ukuran
            </dt>
            <dd className="mt-0.5 text-[13px] font-bold text-[#231F1D] tabular-nums">
              ±3×3 cm
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#6E655E]">
              Kemasan
            </dt>
            <dd className="mt-0.5 text-[13px] font-bold text-[#231F1D]">
              Lock-system
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#6E655E]">
              Pre-Order
            </dt>
            <dd className="mt-0.5 text-[13px] font-bold text-[#231F1D]">
              Sistem H-1
            </dd>
          </div>
        </dl>

        <a
          href="#katalog"
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[#8B4A2B] px-4 text-[15px] font-bold text-[#FFFFFF] hover:bg-[#703A20] transition-colors"
        >
          Pilih Paket PO Batch 1
        </a>
      </FadeUpReveal>
    </section>
  );
}
