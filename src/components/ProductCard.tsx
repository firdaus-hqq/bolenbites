"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FLAVORS, Flavor, Product, formatRupiah } from "@/lib/catalog";
import { FadeUpReveal } from "./MotionPrimitives";
import { QuantityStepper } from "./QuantityStepper";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, flavor: Flavor, quantity: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [selectedFlavor, setSelectedFlavor] = useState<Flavor>("Cokelat");
  const [quantity, setQuantity] = useState<number>(1);
  const [addedNotice, setAddedNotice] = useState<string>("");

  useEffect(() => {
    if (!addedNotice) return;
    const timer = setTimeout(() => setAddedNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [addedNotice]);

  const lineSubtotal = product.price * quantity;

  function handleAdd() {
    onAddToCart(product, selectedFlavor, quantity);
    setAddedNotice(
      `Ditambahkan: ${quantity}x ${product.name} (${selectedFlavor})`
    );
  }

  return (
    <FadeUpReveal>
      <article className="rounded-[16px] border border-[#EAE3D8] bg-[#FFFFFF] p-4">
        <div className="relative overflow-hidden rounded-[12px] border border-[#EAE3D8] bg-[#FAF7F2]">
          <Image
            src={product.imageSrc}
            alt={product.imageAlt}
            width={800}
            height={600}
            unoptimized
            className="h-[220px] w-full object-cover block"
          />
          <span className="absolute bottom-2.5 right-2.5 rounded-[8px] bg-[#231F1D] px-2.5 py-1 text-[11px] font-semibold text-[#FAF7F2]">
            Placeholder Foto • Siap Foto Asli
          </span>
        </div>

        <div className="mt-4">
          <h3 className="text-[19px] font-bold leading-[1.25] tracking-[-0.02em] text-[#231F1D]">
            {product.name}
          </h3>
          <p className="mt-1 text-[13px] font-semibold text-[#6E655E]">
            {product.boxSpec}
          </p>
          <p className="mt-2 text-sm leading-[1.55] text-[#6E655E]">
            {product.description}
          </p>
        </div>

        <div className="mt-4">
          <p
            id={`flavor-label-${product.id}`}
            className="text-xs font-bold text-[#231F1D]"
          >
            Pilih Varian Rasa:
          </p>
          <div
            role="radiogroup"
            aria-labelledby={`flavor-label-${product.id}`}
            className="mt-2 flex flex-wrap gap-2"
          >
            {FLAVORS.map((flavor) => {
              const isSelected = selectedFlavor === flavor;
              return (
                <button
                  key={flavor}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedFlavor(flavor)}
                  className={`min-h-[44px] rounded-[8px] border px-3 text-[13px] font-semibold transition-colors duration-100 cursor-pointer ${
                    isSelected
                      ? "border-[#231F1D] bg-[#231F1D] text-[#FFFFFF]"
                      : "border-[#8E8278] bg-[#FAF7F2] text-[#231F1D] hover:bg-[#EAE3D8]"
                  }`}
                >
                  {flavor}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EAE3D8] pt-4">
          <div>
            <p className="text-xl font-extrabold tracking-tight text-[#231F1D] tabular-nums">
              {formatRupiah(product.price)}
            </p>
            <p className="text-xs text-[#6E655E]">per paket</p>
          </div>

          <QuantityStepper
            quantity={quantity}
            min={1}
            onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
            onIncrement={() => setQuantity((q) => q + 1)}
            itemLabel={product.name}
          />
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="mt-4 min-h-[48px] w-full rounded-[12px] bg-[#8B4A2B] px-4 text-[15px] font-bold text-[#FFFFFF] tabular-nums hover:bg-[#703A20] active:bg-[#703A20] transition-colors duration-100 cursor-pointer"
        >
          Tambah ke Pesanan • {formatRupiah(lineSubtotal)}
        </button>

        {addedNotice ? (
          <p
            role="status"
            aria-live="polite"
            className="mt-2.5 rounded-[8px] bg-[#EBF5EE] px-3 py-2 text-xs font-semibold text-[#206A3E]"
          >
            {addedNotice}
          </p>
        ) : null}
      </article>
    </FadeUpReveal>
  );
}
