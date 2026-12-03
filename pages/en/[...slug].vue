<template>
  <div v-if="story">
    <StoryblokComponent :blok="augmentedBlok" />
  </div>
</template>

<script setup>
const route = useRoute()
const { slug } = route.params
const slugPath = slug && slug.length > 0 ? `en/${slug.join('/')}` : 'en/home'

const { data: story, error } = await useAsyncData(`story-${slugPath}`, async () => {
  try {
    const { data } = await useStoryblokApi().get(`cdn/stories/${slugPath}`, {
      version: route.query._storyblok ? 'draft' : 'published',
    })
    return data?.story ?? null
  } catch (error) {
    const status = error?.status ?? error?.response?.status
    throw createError({ statusCode: Number(status) === 404 ? 404 : 502 })
  }
})

if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })
if (!story.value?.content) throw createError({ statusCode: 404, fatal: true })

const augmentedBlok = computed(() => {
  if (!story.value?.content) return null
  return {
    ...story.value.content,
    _publishedAt: story.value.first_published_at || story.value.published_at,
    _modifiedAt: story.value.published_at,
  }
})
</script>
