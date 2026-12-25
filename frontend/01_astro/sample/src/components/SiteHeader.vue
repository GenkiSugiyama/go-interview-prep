<template>
  <header class="site-header">
    <a href="/" class="logo">サンプル SaaS</a>
    <button type="button" class="menu-button" :aria-expanded="isOpen" aria-controls="global-nav" @click="toggle">
      メニュー
    </button>
    <nav id="global-nav" class="nav" :class="{ 'is-open': isOpen }">
      <a v-for="link in links" :key="link.href" :href="link.href">{{ link.label }}</a>
    </nav>
  </header>
</template>

<script>
export default {
  data() {
    return {
      isOpen: false,
      links: [
        { href: '/', label: 'トップ' },
        { href: '/products/standard', label: '人気のプラン' },
      ],
    }
  },
  methods: {
    toggle() {
      this.isOpen = !this.isOpen
    },
  },
}
</script>

<style scoped>
.site-header {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #ddd;
}

.logo {
  font-weight: bold;
  color: inherit;
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 16px;
}

.menu-button {
  display: none;
}

@media (width < 768px) {
  .menu-button {
    display: block;
  }

  .nav {
    display: none;
    flex-direction: column;
    width: 100%;
  }

  .nav.is-open {
    display: flex;
  }
}
</style>
