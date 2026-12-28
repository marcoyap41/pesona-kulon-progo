"use client";

import { type FormEvent, useState } from "react";
import { Search } from "lucide-react";

export function HeroSearchBar() {
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-[540px] items-center rounded-full bg-neutral-100 p-1.5 pl-5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] ring-1 ring-neutral-100/80 transition-shadow duration-200 focus-within:ring-2 focus-within:ring-primary-400 motion-reduce:transition-none sm:pl-6"
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Mau liburan kemana?"
        aria-label="Cari destinasi wisata di Kulon Progo"
        className="w-full min-w-0 bg-transparent pr-3 text-sm text-neutral-1000 placeholder:text-neutral-600 focus:outline-none sm:text-base"
      />
      <button
        type="submit"
        aria-label="Cari destinasi"
        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-500 text-neutral-100 shadow-sm transition-colors duration-200 hover:bg-primary-600 active:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 motion-reduce:transition-none sm:size-11"
      >
        <Search className="size-4 sm:size-5" strokeWidth={2.25} aria-hidden="true" />
      </button>
    </form>
  );
}
