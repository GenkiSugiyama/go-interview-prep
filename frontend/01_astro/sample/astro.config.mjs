import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'

// https://docs.astro.build/ja/reference/configuration-reference/
export default defineConfig({
  site: 'https://example.com',
  integrations: [vue()],
  // /products/foo を dist/products/foo.html として出力する
  build: {
    format: 'file',
  },
  // build.format: 'file' と組み合わせて、URL の末尾にスラッシュを付けない
  trailingSlash: 'never',
})
