<template>
  <component
    :is="tag"
    :to="to"
    :href="to ? undefined : href"
    :type="tag === 'button' ? 'button' : undefined"
    :class="[
      'inline-flex items-center justify-center gap-2 rounded-lg border-2 font-bold uppercase tracking-wide transition-all duration-200 motion-safe:hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary',
      variantClasses,
      sizeClasses,
    ]"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
// Renders a single element: NuxtLink (to), <a> (href) or <button>.
// Attributes (class, type, disabled, listeners…) fall through to it;
// a passed `type` (e.g. "submit") overrides the default type="button".
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline'
    size?: 'sm' | 'md' | 'lg'
    to?: string
    href?: string
  }>(),
  { variant: 'primary', size: 'md', to: undefined, href: undefined }
)

const NuxtLink = resolveComponent('NuxtLink')
const tag = computed(() => (props.to ? NuxtLink : props.href ? 'a' : 'button'))

// Every variant has border-2 so all variants have the same height.
const variantClasses = computed(() => ({
  primary:   'border-transparent bg-primary text-on-primary hover:bg-primary/90 shadow-sm hover:shadow-md',
  secondary: 'border-transparent bg-white text-primary shadow-md hover:shadow-lg hover:bg-white/95',
  outline:   'border-current text-primary bg-transparent hover:bg-primary/5',
})[props.variant])

const sizeClasses = computed(() => ({
  sm: 'min-h-[40px] px-5 py-2 text-sm',
  md: 'min-h-[48px] px-7 py-3 text-base',
  lg: 'min-h-[56px] px-9 py-4 text-base sm:text-lg',
})[props.size])
</script>
