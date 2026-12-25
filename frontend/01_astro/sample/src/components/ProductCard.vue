<template>
  <a :href="`/products/${slug}`" class="product-card">
    <h3 class="name">{{ name }}</h3>
    <p class="price">月額 {{ price.toLocaleString() }} 円</p>
    <p class="summary">{{ summary }}</p>
  </a>
</template>

<script>
export default {
  props: {
    slug: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    summary: { type: String, default: '' },
  },
}
</script>

<style scoped>
.product-card {
  display: block;
  padding: 16px;
  color: inherit;
  text-decoration: none;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.name {
  margin: 0 0 4px;
}

.price {
  margin: 0;
  font-weight: bold;
}

.summary {
  margin: 8px 0 0;
  font-size: 0.875rem;
  color: #555;
}
</style>
