"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface ActiveCategoryContextValue {
  activeCategorySlug: string | null;
  setActiveCategorySlug: (slug: string | null) => void;
}

const ActiveCategoryContext = createContext<ActiveCategoryContextValue>({
  activeCategorySlug: null,
  setActiveCategorySlug: () => {},
});

export function ActiveCategoryProvider({ children }: { children: ReactNode }) {
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(null);

  return (
    <ActiveCategoryContext.Provider
      value={{ activeCategorySlug, setActiveCategorySlug }}
    >
      {children}
    </ActiveCategoryContext.Provider>
  );
}

export function useActiveCategory() {
  return useContext(ActiveCategoryContext);
}

export function ActiveCategorySync({ slug }: { slug: string }) {
  const { setActiveCategorySlug } = useActiveCategory();

  useEffect(() => {
    setActiveCategorySlug(slug);
    return () => setActiveCategorySlug(null);
  }, [slug, setActiveCategorySlug]);

  return null;
}
