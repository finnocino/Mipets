"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string | null;
  category: string;
  in_stock: boolean;
  stock_count: number | null;
  pet_species: string[] | null;
};

const SPECIES = ["all", "dog", "cat", "bird", "rabbit"] as const;

export default function StoresPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");
  const [species, setSpecies] = useState<(typeof SPECIES)[number]>("all");

  const loadProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name");
    if (error) setError(error.message);
    else setProducts(data as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProducts();
    const channel = supabase
      .channel("products-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => loadProducts(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadProducts]);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))).sort(),
  ];

  const visible = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (species === "all" || (p.pet_species ?? []).includes(species)),
  );

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm font-medium ${
      active
        ? "bg-emerald-700 text-white"
        : "bg-white text-zinc-700 border border-zinc-300 hover:bg-zinc-100"
    }`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900">Pet Stores</h1>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={chip(category === c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-zinc-600">Pet:</span>
          {SPECIES.map((s) => (
            <button
              key={s}
              onClick={() => setSpecies(s)}
              className={chip(species === s)}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p className="text-zinc-600">Loading...</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="text-zinc-600">No products match these filters.</p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <li
            key={p.id}
            className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
              {p.category}
            </p>
            <p className="mt-1 font-semibold text-zinc-900">{p.name}</p>
            {p.description && (
              <p className="mt-1 text-sm text-zinc-600">
                {p.description.replace("[sample] ", "")}
              </p>
            )}
            <div className="mt-auto flex items-center justify-between pt-4">
              <span className="text-lg font-semibold text-zinc-900">
                ${Number(p.price).toFixed(2)}
              </span>
              <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${
                  p.in_stock
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-zinc-200 text-zinc-600"
                }`}
              >
                {p.in_stock
                  ? p.stock_count != null && p.stock_count <= 20
                    ? `Only ${p.stock_count} left`
                    : "In stock"
                  : "Out of stock"}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
