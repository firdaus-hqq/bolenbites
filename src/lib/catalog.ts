export const FLAVORS = ["Cokelat", "Keju Cokelat", "Keju Lumer"] as const;

export type Flavor = (typeof FLAVORS)[number];

export interface Product {
  id: string;
  name: string;
  boxSpec: string;
  description: string;
  price: number;
  imageSrc: string;
  imageAlt: string;
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  flavor: Flavor;
  unitPrice: number;
  quantity: number;
  imageSrc: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "paket-standar",
    name: "Paket Standar (Box isi 6 pcs)",
    boxSpec: "Box isi 6 pcs • ±3×3 cm lock-system",
    description:
      "Enam potong bolen mini sekali gigit dengan kulit pastry renyah tanpa remah berantakan.",
    price: 20000,
    imageSrc: "/images/paket-standar.svg",
    imageAlt:
      "Placeholder visual Paket Standar Bolen Mini-Bites box isi 6 pcs",
  },
  {
    id: "paket-coffee-pairing",
    name: "Paket Kolaborasi Coffee Pairing",
    boxSpec: "Box isi 6 pcs • 1 cup kopi dingin",
    description:
      "Satu box Bolen Mini-Bites dipadukan minuman kopi dingin untuk menemani jadwal kuliah.",
    price: 47000,
    imageSrc: "/images/paket-coffee.svg",
    imageAlt:
      "Placeholder visual Paket Kolaborasi Coffee Pairing berisi 6 pcs bolen dan kopi dingin",
  },
  {
    id: "paket-ice-cream-fusion",
    name: "Paket Kolaborasi Ice Cream Fusion",
    boxSpec: "Box isi 6 pcs • 1 cup es krim",
    description:
      "Perpaduan bolen mini hangat yang renyah dengan es krim lembut dalam satu paket praktis.",
    price: 47000,
    imageSrc: "/images/paket-icecream.svg",
    imageAlt:
      "Placeholder visual Paket Kolaborasi Ice Cream Fusion berisi 6 pcs bolen dan es krim",
  },
];

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}
