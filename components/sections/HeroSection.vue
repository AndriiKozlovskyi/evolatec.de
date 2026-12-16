<template>
  <section
    data-nav-label="Start"
    data-nav-icon="home"
    class="relative min-h-[calc(100svh-5rem)] md:min-h-[min(85vh,820px)] lg:min-h-[calc(100vh-5rem)] flex items-center overflow-hidden"
  >
    <!-- Hero background image -->
    <div class="absolute inset-0 bg-[#1e1638]">
      <img
        src="/assets/hero-bg.png"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />
      <div class="absolute inset-0" style="background: linear-gradient(to bottom, transparent 60%, #1e1638 100%);"></div>
    </div>

    <!-- Content -->
    <div class="relative z-10 w-full max-w-container-max mx-auto px-gutter pt-10 pb-12 md:pt-14 md:pb-14">
      <div class="max-w-2xl">

        <!-- Badge -->
        <span class="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-5 font-black text-inverse-primary">
          {{ badge }}
        </span>

        <!-- Title -->
        <h1 class="font-display text-4xl sm:text-5xl md:text-[3.75rem] font-extrabold text-white leading-[1.1] mb-6">
          {{ title }}
        </h1>

        <!-- Description -->
        <p class="text-white/65 text-base md:text-lg leading-relaxed mb-10 max-w-xl">
          {{ description }}
        </p>

        <!-- CTAs -->
        <div class="flex flex-col sm:flex-row gap-3 mb-14">
          <!-- Mobile: smaller type + optional short label so long CTAs stay on one line -->
          <BaseButton :to="isEnglish ? '/en/contact' : '/kontakt'" class="w-full sm:w-auto max-sm:px-5 max-sm:text-sm max-sm:tracking-normal" variant="secondary" size="md">
            <template v-if="primaryCTAShort">
              <span class="sm:hidden whitespace-nowrap">{{ primaryCTAShort }}</span>
              <span class="hidden sm:inline">{{ primaryCTA }}</span>
            </template>
            <template v-else>{{ primaryCTA }}</template>
          </BaseButton>
          <BaseButton :to="isEnglish ? '/en/website-cost-calculator' : '/webseite-kosten-kalkulator'" class="w-full sm:w-auto max-sm:px-5 max-sm:text-sm max-sm:tracking-normal !border-white/30 !text-white hover:!bg-white/10" variant="outline" size="md">
            {{ secondaryCTA }}
          </BaseButton>
        </div>

        <!-- Stats strip -->
        <div class="relative pt-8">
          <div class="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-violet-400/35 via-white/10 to-transparent"></div>
          <div class="grid grid-cols-2 sm:grid-cols-4 items-start text-center">
            <div
              v-for="(stat, i) in stats"
              :key="stat.label"
              :class="[
                'flex flex-col gap-1.5 py-2 px-3 sm:px-6 sm:first:pl-0',
                i < stats.length - 1 ? 'sm:border-r sm:border-white/[0.12]' : '',
              ]"
            >
              <span translate="no" class="notranslate material-symbols-outlined text-[1.1rem] leading-none text-white">{{ stat.icon }}</span>
              <div class="font-black text-[1rem] leading-none text-white">
                {{ stat.value }}
              </div>
              <div class="text-white/40 text-[0.65rem] uppercase tracking-widest">{{ stat.label }}</div>
            </div>
          </div>
        </div>

      </div>
    </div>

  </section>
</template>

<script setup lang="ts">
const { isEnglish } = useLanguageSwitcher();

withDefaults(
  defineProps<{
    backgroundImage?: string;
    badge: string;
    title: string;
    description: string;
    primaryCTA: string;
    /** Optional shorter label shown below the sm breakpoint */
    primaryCTAShort?: string;
    secondaryCTA: string;
    stats: Array<{ value: string; label: string; icon: string }>;
  }>(),
  {}
);
</script>
