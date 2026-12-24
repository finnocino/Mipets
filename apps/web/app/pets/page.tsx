"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";

type Pet = {
  id: string;
  name: string;
  species: "dog" | "cat" | "bird" | "rabbit" | "other";
  breed: string | null;
  age: number | null;
  weight: number | null;
  diet_notes: string | null;
  health_notes: string | null;
};

const SPECIES = ["dog", "cat", "bird", "rabbit", "other"] as const;

const emptyForm = {
  name: "",
  species: "dog" as Pet["species"],
  breed: "",
  age: "",
  weight: "",
  diet_notes: "",
  health_notes: "",
};

export default function PetsPage() {
  const { user, loading } = useUser();
  const [pets, setPets] = useState<Pet[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const loadPets = useCallback(async () => {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setPets(data as Pet[]);
  }, []);

  useEffect(() => {
    if (user) loadPets();
  }, [user, loadPets]);

  async function addPet(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    const { error } = await supabase.from("pets").insert({
      owner_id: user.id,
      name: form.name,
      species: form.species,
      breed: form.breed || null,
      age: form.age ? Number(form.age) : null,
      weight: form.weight ? Number(form.weight) : null,
      diet_notes: form.diet_notes || null,
      health_notes: form.health_notes || null,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setForm(emptyForm);
    loadPets();
  }

  async function deletePet(id: string) {
    const { error } = await supabase.from("pets").delete().eq("id", id);
    if (error) setError(error.message);
    else loadPets();
  }

  if (loading) return <p className="text-zinc-600">Loading...</p>;

  if (!user) {
    return (
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">My Pets</h1>
        <p className="mt-2 text-zinc-600">
          <Link href="/login" className="text-emerald-700 underline">
            Log in
          </Link>{" "}
          to see and add your pets.
        </p>
      </div>
    );
  }

  const input =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900";

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-zinc-900">My Pets</h1>

      <form
        onSubmit={addPet}
        className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-2"
      >
        <h2 className="font-medium text-zinc-900 sm:col-span-2">Add a pet</h2>
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={input}
        />
        <select
          value={form.species}
          onChange={(e) =>
            setForm({ ...form, species: e.target.value as Pet["species"] })
          }
          className={input}
        >
          {SPECIES.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <input
          placeholder="Breed (optional)"
          value={form.breed}
          onChange={(e) => setForm({ ...form, breed: e.target.value })}
          className={input}
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="Age (years)"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            className={input}
          />
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="Weight (kg)"
            value={form.weight}
            onChange={(e) => setForm({ ...form, weight: e.target.value })}
            className={input}
          />
        </div>
        <textarea
          placeholder="Diet notes (optional)"
          value={form.diet_notes}
          onChange={(e) => setForm({ ...form, diet_notes: e.target.value })}
          className={input}
        />
        <textarea
          placeholder="Health notes (optional)"
          value={form.health_notes}
          onChange={(e) => setForm({ ...form, health_notes: e.target.value })}
          className={input}
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 py-2 font-medium text-white hover:bg-emerald-800 sm:col-span-2"
        >
          Add pet
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {pets.length === 0 ? (
        <p className="text-zinc-600">No pets yet. Add your first one above.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {pets.map((pet) => (
            <li
              key={pet.id}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-lg font-semibold text-zinc-900">
                    {pet.name}
                  </p>
                  <p className="text-sm text-zinc-600">
                    {pet.species}
                    {pet.breed ? ` · ${pet.breed}` : ""}
                    {pet.age != null ? ` · ${pet.age} yrs` : ""}
                    {pet.weight != null ? ` · ${pet.weight} kg` : ""}
                  </p>
                </div>
                <button
                  onClick={() => deletePet(pet.id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
              {pet.diet_notes && (
                <p className="mt-2 text-sm text-zinc-700">
                  <span className="font-medium">Diet:</span> {pet.diet_notes}
                </p>
              )}
              {pet.health_notes && (
                <p className="mt-1 text-sm text-zinc-700">
                  <span className="font-medium">Health:</span>{" "}
                  {pet.health_notes}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
