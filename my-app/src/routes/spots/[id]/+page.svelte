<script lang="ts">
	import { enhance } from '$app/forms';
	import Swal from 'sweetalert2';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageData } from './$types';

	export let data: PageData;

	let selectedRating = 0;
	let submitting = false;
	let ratingFormEl: HTMLFormElement | undefined;
	let currentAverageRating = data.averageRating ?? 0;
	let currentNumRating = data.numRating ?? 0;

	const isPlaceholder = (val: string | undefined) =>
		!val || val.toLowerCase().startsWith('placeholder');

	type RatingActionSuccess = {
		success: true;
		rating: number;
		averageRating: number;
		numRating: number;
	};

	function isRatingActionSuccess(value: unknown): value is RatingActionSuccess {
		if (typeof value !== 'object' || value === null) return false;
		const candidate = value as Partial<RatingActionSuccess>;
		return (
			candidate.success === true &&
			typeof candidate.rating === 'number' &&
			typeof candidate.averageRating === 'number' &&
			typeof candidate.numRating === 'number'
		);
	}

	const enhanceRatingSubmit: SubmitFunction = () => {
		submitting = true;
		return async ({ result }) => {
			submitting = false;
			if (result.type === 'success' && isRatingActionSuccess(result.data)) {
				currentAverageRating = result.data.averageRating;
				currentNumRating = result.data.numRating;
				await Swal.fire({
					icon: 'success',
					title: `Thanks for ${result.data.rating} stars!`,
					showConfirmButton: false,
					timer: 1200
				});
				return;
			}

			await Swal.fire({
				icon: 'error',
				title: 'Rating failed',
				text: 'Please try again.'
			});
		};
	};

	function selectRating(newRating: number) {
		selectedRating = newRating;
		ratingFormEl?.requestSubmit();
	}
</script>

<div class="flex flex-col items-center rounded-2xl gap-2 shadow-md p-2 font-Manrope max-w-[1280px]">
	<!-- Title + badge -->
	<div class="flex flex-col items-center gap-2 pt-10 pb-4">
		<p class="font-extrabold text-4xl">{data.name}</p>
		<div class="flex gap-2">
			{#if data.type}
				<span class="text-sm font-semibold px-3 py-1 rounded-full bg-orange-100 text-[rgb(232,158,61)]">
					{data.type}
				</span>
			{/if}
			{#if data.description}
				<span class="text-sm font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-500">-
					{data.description}-
				</span>
			{/if}
		</div>
	</div>

	<!-- Image + details -->
	<div class="flex flex-row items-start rounded-md transition p-4 gap-6 w-full">
		<img
			src="/Spots_images/{data.pic}"
			alt="spot image for {data.name}"
			class="max-w-[60%] w-full aspect-[16/10] object-cover flex transition rounded-xl ease-in-out hover:scale-105"
		/>
		<div class="flex flex-col p-4 gap-4 flex-1">
			<p class="text-xl font-Manrope">
				{data.longDescription}
			</p>
			<div class="flex font-bolder font-Manrope text-xl items-center gap-1">
				Average Rating:
				<span class="text-green-500">{currentAverageRating}</span>
				{#each Array(5) as _, i}
					<span class={i < Math.round(currentAverageRating) ? 'text-orange-400' : 'text-gray-300'}>★</span>
				{/each}
				<span class="text-gray-400 text-base">({currentNumRating})</span>
			</div>
			<a
				href="/spots/"
				class="font-Manrope text-[rgb(232,158,61)] w-fit text-xl hover:underline">← Back</a
			>
		</div>
	</div>
</div>

<!-- Info bar -->
<div class="flex w-full gap-5 shadow-md rounded-2xl p-4 justify-between flex-wrap">
	<div class="flex flex-col gap-1">
		<h3 class="underline font-semibold">Rating</h3>
		<p>⭐ {currentAverageRating} ({currentNumRating} ratings)</p>
	</div>

	<div class="flex flex-col gap-1">
		<h3 class="underline font-semibold">Daily Price</h3>
		<p>{data.price} — {data.type}</p>
	</div>

	<div class="flex flex-col gap-1">
		<h3 class="underline font-semibold">Contact</h3>
		{#if isPlaceholder(data.phoneNumber)}
			<p class="text-gray-400 italic text-sm">Phone not available</p>
		{:else}
			<p>{data.phoneNumber}</p>
		{/if}
		{#if isPlaceholder(data.address)}
			<p class="text-gray-400 italic text-sm">Address not available</p>
		{:else}
			<p>{data.address}</p>
		{/if}
	</div>

	<div class="flex flex-col gap-1">
		<h3 class="underline font-semibold">Website</h3>
		{#if isPlaceholder(data.website)}
			<p class="text-gray-400 italic text-sm">Website not available</p>
		{:else}
			<a href="https://{data.website}" target="_blank" class="text-[rgb(232,158,61)] hover:underline">{data.website}</a>
		{/if}
	</div>
</div>

<!-- Rating Section -->
<div class="reviewAndRating">
	<div class="flex min-h-[140px] w-full items-center py-10 justify-center rounded-lg lg:overflow-visible">
		<div class="flex flex-col items-center gap-6 font-bold text-blue-gray-500">
			<h2 class="text-2xl pb-2">Rate this spot</h2>

			<div class="inline-flex items-center">
				<form
					bind:this={ratingFormEl}
					method="post"
					action="?/myform"
					use:enhance={enhanceRatingSubmit}
				>
					<input type="hidden" name="spotId" value={data.id} />
					<div class="rating flex justify-center flex-row-reverse gap-5 group">
						{#each Array(5) as _, i (5 - i)}
							<input
								class="hidden peer"
								type="radio"
								id={`star${5 - i}`}
								bind:group={selectedRating}
								value={5 - i}
								name="selRating"
								on:change={() => selectRating(5 - i)}
								disabled={submitting}
							/>
							<label
								class="text-gray-500 text-3xl cursor-pointer peer-checked:text-orange-400 peer-hover:text-orange-400 group-hover:peer-checked:text-orange-400 {submitting ? 'opacity-50 cursor-not-allowed' : ''}"
								for={`star${5 - i}`}
							>
								★
							</label>
						{/each}
					</div>
					{#if submitting}
						<p class="mt-4 text-center text-sm text-gray-400">Submitting...</p>
					{/if}
				</form>
			</div>
		</div>
	</div>
</div>
