import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CompareProduct {
  id?: string;
  slug: string;
  name: string;
  sku?: string;
  price: number;
  salePrice?: number;
  comparePrice?: number | null;
  discountPercent?: number;
  inStock?: boolean;
  image?: string;
  brand?: string;
  shortDescription?: string;
  features?: string[];
  specs?: Record<string, string>;
}

interface CompareStore {
  items: CompareProduct[];
  isModalOpen: boolean;
  addItem: (item: CompareProduct) => void;
  removeItem: (slug: string) => void;
  clearAll: () => void;
  isInCompare: (slug: string) => boolean;
  openModal: () => void;
  closeModal: () => void;
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set, get) => ({
      items: [],
      isModalOpen: false,
      addItem: (item) => {
        const { items } = get();
        if (items.length >= 4) return;
        if (items.find((i) => i.slug === item.slug)) return;
        set({ items: [...items, item] });
      },
      removeItem: (slug) =>
        set((state) => {
          const next = state.items.filter((i) => i.slug !== slug);
          return {
            items: next,
            isModalOpen: next.length > 0 ? state.isModalOpen : false,
          };
        }),
      clearAll: () => set({ items: [], isModalOpen: false }),
      isInCompare: (slug) => get().items.some((i) => i.slug === slug),
      openModal: () => set({ isModalOpen: true }),
      closeModal: () => set({ isModalOpen: false }),
    }),
    {
      name: "compare-store",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
