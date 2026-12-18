import { CartItem, formatRupiah } from "./catalog";

export const USER_STORAGE_KEY = "bolen_bites_user";
export const GAS_WEBHOOK_TIMEOUT_MS = 3000;

export interface CheckoutUser {
  nama: string;
  whatsapp: string;
  titikAntar: string;
  catatan: string;
}

const SERVER_EMPTY_USER: CheckoutUser = {
  nama: "",
  whatsapp: "",
  titikAntar: "",
  catatan: "",
};

const userListeners = new Set<() => void>();
let cachedRawUser: string | null | undefined;
let cachedParsedUser: CheckoutUser = SERVER_EMPTY_USER;
let cachedHasSavedUser = false;
let cachedClientOrderId = "";

function parseStoredUser(raw: string | null): {
  user: CheckoutUser;
  hasSaved: boolean;
} {
  if (!raw) return { user: SERVER_EMPTY_USER, hasSaved: false };
  try {
    const parsed = JSON.parse(raw) as Partial<CheckoutUser>;
    const user: CheckoutUser = {
      nama: typeof parsed.nama === "string" ? parsed.nama : "",
      whatsapp: typeof parsed.whatsapp === "string" ? parsed.whatsapp : "",
      titikAntar:
        typeof parsed.titikAntar === "string" ? parsed.titikAntar : "",
      catatan: typeof parsed.catatan === "string" ? parsed.catatan : "",
    };
    const hasSaved = Boolean(
      user.nama || user.whatsapp || user.titikAntar || user.catatan
    );
    return { user, hasSaved };
  } catch {
    return { user: SERVER_EMPTY_USER, hasSaved: false };
  }
}

export function subscribeUserStorage(listener: () => void): () => void {
  userListeners.add(listener);
  if (typeof window === "undefined") {
    return () => userListeners.delete(listener);
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === USER_STORAGE_KEY || event.key === null) {
      cachedRawUser = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    userListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getUserSnapshot(): CheckoutUser {
  if (typeof window === "undefined") return SERVER_EMPTY_USER;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (raw !== cachedRawUser) {
      cachedRawUser = raw;
      const parsed = parseStoredUser(raw);
      cachedParsedUser = parsed.user;
      cachedHasSavedUser = parsed.hasSaved;
    }
    return cachedParsedUser;
  } catch {
    return SERVER_EMPTY_USER;
  }
}

export function getUserServerSnapshot(): CheckoutUser {
  return SERVER_EMPTY_USER;
}

export function hasSavedUserInStorage(): boolean {
  getUserSnapshot();
  return cachedHasSavedUser;
}

export function getInitialClientOrderId(): string {
  if (typeof window === "undefined") return "";
  if (!cachedClientOrderId) {
    cachedClientOrderId = generateOrderId();
  }
  return cachedClientOrderId;
}

export function getServerOrderId(): string {
  return "";
}

function notifyUserStorageListeners(): void {
  for (const listener of userListeners) {
    listener();
  }
}

export type CheckoutFieldErrors = Partial<
  Record<"nama" | "whatsapp" | "titikAntar" | "cart", string>
>;

export interface OrderPayload {
  orderId: string;
  batchStatus: string;
  createdAt: string;
  user: CheckoutUser;
  items: Array<{
    productId: string;
    productName: string;
    flavor: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  totalAmount: number;
  whatsappMessage: string;
}

export interface WebhookResult {
  ok: boolean;
  reason: "sent" | "not_configured" | "timeout" | "error";
  message: string;
}

export function createEmptyUser(): CheckoutUser {
  return {
    nama: "",
    whatsapp: "",
    titikAntar: "",
    catatan: "",
  };
}

export function getWhatsAppTargetNumber(): string {
  const configured = process.env.NEXT_PUBLIC_WA_NUMBER?.trim();
  if (!configured) return "628XXXXXXXXXX";
  const digits = configured.replace(/\D/g, "");
  return digits.length > 0 ? digits : "628XXXXXXXXXX";
}

export function generateOrderId(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  let randomNum = Math.floor(Math.random() * 1000);

  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint16Array(1);
    window.crypto.getRandomValues(buf);
    randomNum = buf[0] % 1000;
  }

  const suffix = String(randomNum).padStart(3, "0");
  return `BB-${month}${day}-${suffix}`;
}

export function loadSavedUser(): CheckoutUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CheckoutUser>;
    return {
      nama: typeof parsed.nama === "string" ? parsed.nama : "",
      whatsapp: typeof parsed.whatsapp === "string" ? parsed.whatsapp : "",
      titikAntar: typeof parsed.titikAntar === "string" ? parsed.titikAntar : "",
      catatan: typeof parsed.catatan === "string" ? parsed.catatan : "",
    };
  } catch {
    return null;
  }
}

export function saveUserToStorage(user: CheckoutUser): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(user);
    window.localStorage.setItem(USER_STORAGE_KEY, serialized);
    cachedRawUser = serialized;
    cachedParsedUser = user;
    cachedHasSavedUser = Boolean(
      user.nama || user.whatsapp || user.titikAntar || user.catatan
    );
    notifyUserStorageListeners();
  } catch {
    // Ignore storage errors in restricted private browsing modes.
  }
}

export function clearUserStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    cachedRawUser = null;
    cachedParsedUser = SERVER_EMPTY_USER;
    cachedHasSavedUser = false;
    notifyUserStorageListeners();
  } catch {
    // Ignore storage errors in restricted private browsing modes.
  }
}

export function validateOrder(
  items: CartItem[],
  user: CheckoutUser
): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (items.length === 0) {
    errors.cart = "Pilih minimal satu paket bolen terlebih dahulu.";
  }

  if (!user.nama.trim()) {
    errors.nama = "Nama pemesan wajib diisi.";
  }

  const rawWa = user.whatsapp.trim();
  const digitsOnly = rawWa.replace(/\D/g, "");
  if (!rawWa) {
    errors.whatsapp = "Nomor WhatsApp wajib diisi.";
  } else if (digitsOnly.length < 9 || digitsOnly.length > 15) {
    errors.whatsapp = "Masukkan nomor WhatsApp yang valid (9 hingga 15 digit).";
  }

  if (!user.titikAntar.trim()) {
    errors.titikAntar = "Titik antar area kampus wajib diisi.";
  }

  return errors;
}

export function buildWhatsAppMessage({
  orderId,
  items,
  user,
  totalAmount,
}: {
  orderId: string;
  items: CartItem[];
  user: CheckoutUser;
  totalAmount: number;
}): string {
  const itemLines =
    items.length > 0
      ? items.map(
          (item, index) =>
            `${index + 1}. ${item.productName} [${item.flavor}] x${item.quantity} = ${formatRupiah(
              item.unitPrice * item.quantity
            )}`
        )
      : ["(Belum ada paket dipilih)"];

  const lines = [
    "Halo Bolen Mini-Bites! Saya ingin pesan PO Batch 1:",
    "",
    `Order ID: ${orderId || "BB-MMDD-XXX"}`,
    "",
    "Detail Pesanan:",
    ...itemLines,
    "",
    `Subtotal: ${formatRupiah(totalAmount)}`,
    "",
    "Data Pengiriman Kampus:",
    `Nama: ${user.nama.trim() || "-"}`,
    `No. WhatsApp: ${user.whatsapp.trim() || "-"}`,
    `Titik Antar: ${user.titikAntar.trim() || "-"}`,
  ];

  if (user.catatan.trim()) {
    lines.push(`Catatan: ${user.catatan.trim()}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  const target = getWhatsAppTargetNumber();
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export async function submitOrderToWebhook(
  payload: OrderPayload
): Promise<WebhookResult> {
  const webhookUrl = process.env.NEXT_PUBLIC_GAS_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return {
      ok: false,
      reason: "not_configured",
      message:
        "Catatan webhook otomatis belum aktif, pesanan tetap diteruskan ke WhatsApp agar tidak hilang.",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, GAS_WEBHOOK_TIMEOUT_MS);

  try {
    // Use text/plain so Google Apps Script doPost avoids CORS preflight rejection.
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: "error",
        message:
          "Server catatan sedang sibuk, pesanan tetap diteruskan ke WhatsApp agar tidak hilang.",
      };
    }

    return {
      ok: true,
      reason: "sent",
      message: "Pesanan tercatat dan siap dikirim melalui WhatsApp.",
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        ok: false,
        reason: "timeout",
        message:
          "Koneksi catatan melewati batas 3 detik, pesanan tetap diteruskan ke WhatsApp.",
      };
    }

    return {
      ok: false,
      reason: "error",
      message:
        "Koneksi catatan sedang offline, pesanan tetap diteruskan ke WhatsApp agar tidak hilang.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
