<template>
  <section class="hero">
    <h1 class="title">{{ title }}</h1>
    <p class="lead">{{ lead }}</p>
  </section>
</template>

<script>
export default {
  props: {
    title: { type: String, required: true },
    lead: { type: String, default: '' },
  },
}
</script>

<style scoped>
.hero {
  padding: 48px 0;
  text-align: center;
}

.title {
  margin: 0 0 8px;
  font-size: 2rem;
}

.lead {
  margin: 0;
  color: #555;
}
</style>
