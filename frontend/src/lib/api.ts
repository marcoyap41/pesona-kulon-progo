// Base URL API backend, hanya dipakai di server. Default: backend lokal saat development
const API_URL = process.env.API_URL ?? "http://localhost:4000/api/v1";

/** GET ke API publik, mengembalikan `data` dari envelope backend, atau null jika gagal. */
export async function apiGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) {
      console.error(`[api] GET ${path} -> ${res.status}`);
      return null;
    }
    const body: { data: T } = await res.json();
    return body.data;
  } catch (error) {
    // Backend tidak bisa dihubungi: section terkait disembunyikan, halaman tetap tampil
    console.error(`[api] GET ${path} gagal:`, error);
    return null;
  }
}
