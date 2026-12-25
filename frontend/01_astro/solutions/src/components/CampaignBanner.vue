<template>
  <aside class="campaign-banner">
    <!-- 両方を HTML に出しておき、どちらを見せるかは CSS のメディアクエリで決める -->
    <p class="text for-pc">今なら全プラン 30 日間無料。PC からのお申し込みで導入ガイドをプレゼント。</p>
    <p class="text for-sp">今なら 30 日間無料</p>
  </aside>
</template>

<script>
// 課題 2 の模範解答です。
// mounted() で画面幅を判定する必要がなくなったので、data も mounted も不要になった。
// JS が要らないので、ページ側で client:* を付けずに使える。
export default {}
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

.for-sp {
  display: none;
}

@media (width < 768px) {
  .for-pc {
    display: none;
  }

  .for-sp {
    display: block;
  }
}
</style>
