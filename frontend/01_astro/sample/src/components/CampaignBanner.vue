<template>
  <aside class="campaign-banner">
    <p v-if="isPc" class="text">今なら全プラン 30 日間無料。PC からのお申し込みで導入ガイドをプレゼント。</p>
    <p v-else class="text">今なら 30 日間無料</p>
  </aside>
</template>

<script>
export default {
  data() {
    return {
      isPc: false,
    }
  },
  mounted() {
    this.isPc = window.matchMedia('(width >= 768px)').matches
  },
}
</script>

<style scoped>
.campaign-banner {
  padding: 12px 16px;
  margin: 24px 0;
  text-align: center;
  background: #fff4d6;
  border-radius: 8px;
}

.text {
  margin: 0;
  font-weight: bold;
}
</style>
