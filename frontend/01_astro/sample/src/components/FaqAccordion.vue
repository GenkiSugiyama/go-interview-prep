<template>
  <section class="faq">
    <h2>よくある質問</h2>
    <dl class="list">
      <div v-for="(item, index) in items" :key="item.question" class="item">
        <dt>
          <button type="button" class="question" :aria-expanded="openIndex === index" @click="toggle(index)">
            {{ item.question }}
          </button>
        </dt>
        <dd v-show="openIndex === index" class="answer">{{ item.answer }}</dd>
      </div>
    </dl>
  </section>
</template>

<script>
export default {
  props: {
    items: { type: Array, required: true },
  },
  data() {
    return {
      openIndex: null,
    }
  },
  methods: {
    toggle(index) {
      this.openIndex = this.openIndex === index ? null : index
    },
  },
}
</script>

<style scoped>
.faq {
  margin-top: 48px;
}

.list {
  margin: 0;
}

.item {
  border-bottom: 1px solid #ddd;
}

.question {
  width: 100%;
  padding: 12px 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  background: none;
  border: none;
}

.answer {
  padding: 0 0 12px;
  margin: 0;
  color: #555;
}
</style>
