<svelte:head>
  <title>Visit Neretva</title>
  <meta
    name="description"
    content="Discover spots, activities, and experiences across the Neretva valley."
  />
</svelte:head>

<main class="mx-auto w-full max-w-[1280px] px-8 py-16">
  <section class="grid gap-10 md:grid-cols-2 md:items-center">
    <div class="flex flex-col gap-6">
      <p class="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">
        Welcome
      </p>
      <h1 class="text-4xl font-bold leading-tight text-[#E89E3D] md:text-5xl">
        Explore the best of <span class="text-green-600">Neretva</span>
      </h1>
      <p class="text-base leading-7 text-slate-700 md:text-lg">
        Browse local spots, filter by activity, and dive into detailed pages
        with ratings and useful info.
      </p>
      <div class="flex flex-wrap gap-3">
        <a
          href="/spots"
          class="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Open Spots
        </a>
        <a
          href="/search"
          class="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
        >
          Search
        </a>
      </div>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-lg font-bold text-slate-900">Quick links</h2>
      <div class="mt-4 flex flex-col gap-3 text-sm">
        <a class="rounded-lg bg-slate-50 px-3 py-2 hover:bg-slate-100" href="/spots"
          >All spots</a
        >
        <a class="rounded-lg bg-slate-50 px-3 py-2 hover:bg-slate-100" href="/search"
          >Search spots</a
        >
        <a class="rounded-lg bg-slate-50 px-3 py-2 hover:bg-slate-100" href="/startAuth"
          >Start auth</a
        >
      </div>
    </div>
  </section>
</main>
