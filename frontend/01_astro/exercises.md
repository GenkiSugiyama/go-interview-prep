# 01. Astro の基本: 問題

解答は [answers.md](answers.md) にあります。まず自分の言葉で答えを書いてから見ましょう。

## コードを読む問題

### Q1. このログはどこに出る？

次の `.astro` ページと Vue コンポーネントがあります。`npm run build` したあと、ブラウザでページを開きました。
①〜⑤ のログは、それぞれ **「ビルド時のターミナル」「ブラウザのコンソール」「両方」「どこにも出ない」** のどれに出ますか？

```astro
---
// src/pages/q1.astro
import Counter from '../components/Counter.vue'
import Label from '../components/Label.vue'
console.log('①')
---
<Counter client:load />
<Label />
<script>
  console.log('②')
</script>
```

```vue
<!-- src/components/Counter.vue -->
<script>
export default {
  created() { console.log('③') },
  mounted() { console.log('④') },
}
</script>
```

```vue
<!-- src/components/Label.vue -->
<script>
export default {
  mounted() { console.log('⑤') },
}
</script>
```

ヒント: 「frontmatter」「`<script>`」「SSR で動くフック」「`client:*` の有無」の 4 つで考えます。

### Q2. `client:*` は必要？

`sample/src/pages/index.astro` では、すべての Vue コンポーネントに `client:load` が付いています。
各コンポーネントのコード（`sample/src/components/`）を読んで、次の表を埋めてください。

| コンポーネント | ハイドレーションは必要？ | 理由 | 付けるなら、どのディレクティブ？ |
| --- | --- | --- | --- |
| `SiteHeader` | | | |
| `HeroSection` | | | |
| `CampaignBanner` | | | |
| `ProductCard`（一覧で複数） | | | |
| `FaqAccordion` | | | |

### Q3. `CampaignBanner` の HTML

`sample/src/components/CampaignBanner.vue` は、`mounted()` で画面幅を調べて文言を切り替えています。

1. `npm run build` で出力される `dist/index.html` には、PC 用と SP 用のどちらの文言が入っていますか？
2. PC で見たユーザーには、何が起こりますか？
3. このコンポーネントから `client:load` を**外すだけ**にすると、PC ではどう表示されますか？
4. どう直すのがよいですか？

### Q4. この `getStaticPaths` の問題点は？

あるメディアサイトの記事ページです。問題点を 3 つ以上挙げてください。

```astro
---
// src/pages/articles/[id].astro
import { getEntries } from '../../lib/cms'

export async function getStaticPaths() {
  const { items } = await getEntries({ contentType: 'article', limit: 100 })

  return items.map((item) => ({
    params: { id: item.fields.number },   // number は記事番号（数値）
    props: { item },                      // エントリーをまるごと渡す
  }))
}

const { item } = Astro.props
---
<h1>{item.fields.title as string}</h1>
<ArticleBody body={item.fields.body} client:load />
```

### Q5. 商品が 3 件しか表示されない

`sample` を起動すると、トップページの「料金プラン」に商品が 3 件しか表示されません。
`index.astro` では `limit: 10` を指定していて、データ（`sample/src/data/products.json`）は 7 件あります。

1. なぜ 3 件しか表示されないのですか？（`sample/src/lib/cms.ts` を読んでください）
2. このバグが本番で起きたとき、気づきにくいのはなぜですか？
3. 3 件の中にはたまたま入っていませんが、もし表示されたら困るデータが `products.json` に 2 件あります。どれで、何が起こりますか？

### Q6. 出力形式と URL

`sample/astro.config.mjs` は `build.format: 'file'`、`trailingSlash: 'never'` です。

1. `src/pages/products/[slug].astro` から作られる `slug = light` のページは、`dist/` のどこに出力されますか？
2. `BaseLayout.astro` で `Astro.url.pathname` から `.html` を取り除いているのはなぜですか？ この処理がないと、canonical URL はどうなりますか？
3. `BaseLayout.astro` では、さらに `.replace(/\/index$/, '') || '/'` もしています。これがないと、トップページの canonical URL はどうなりますか？

## 手を動かす課題

準備:

```bash
cd frontend/01_astro/sample
npm install
npm run dev
```

> 課題の前に、元の状態を残しておきたい場合は `git stash` や別ブランチを使ってください。
> 模範解答を試すときは、`solutions/src/` の中身を `sample/src/` の同じ場所に上書きコピーします。

### 課題 1: 商品詳細ページを `getStaticPaths` で生成する（目安 1.5h）

`/products/light` のような商品詳細ページを作ります。

1. `sample/src/lib/product.ts` の `toProduct` を実装する
   - 必須フィールド（`slug` / `name` / `price` / `summary`）が欠けている、または型が違うときは、`console.warn` でエントリーの ID を出して `null` を返す
   - `features` は文字列の配列にする（配列でなければ空配列）
   - 0 円のプランも正しいデータとして扱う
2. 同じファイルの `getAllProducts` を実装する
   - `getEntries` は 1 回に最大 `MAX_LIMIT`（3）件しか返さない。`skip` でページを送って**全件**取得する
   - `toProduct` で変換し、`null` を除く（戻り値は `Product[]`）
3. `sample/src/pages/products/[slug].astro` の `getStaticPaths` を実装する

完成の確認:

```bash
npm run build
ls dist/products
```

- [ ] `dist/products/` に **5 ファイル**できている（7 件のうち 2 件はデータ不備で除外される）
- [ ] ビルドログに、除外した 2 件の ID が `console.warn` で出ている
- [ ] `npm run dev` で `/products/nonprofit` を開くと「月額 0 円」と表示される
- [ ] `/products/education` は 404 になる
- [ ] エディタで `[slug].astro` の `product.` と打つと、`Product` のフィールドが補完される

発展（任意）: 「データ不備は 1 件でもあればビルドを失敗させる」方針にするなら、どこをどう変えますか？ どちらの方針がよいか、理由も考えてみましょう。

### 課題 2: ハイドレーションを見直して JS を減らす（目安 1h）

Q2・Q3 の答えをもとに、トップページの JS を減らします。課題 1 が終わってから取り組んでください。

1. 変更前に `npm run build` し、JS の合計サイズを記録する

   ```bash
   npm run build
   du -ch dist/_astro/*.js | tail -1         # JS の合計サイズ
   grep -o '<astro-island' dist/index.html | wc -l   # ハイドレートされる島の数
   ```

2. `sample/src/pages/index.astro` の `client:*` を見直す（不要なものは外す、必要なものは適切なディレクティブにする）
3. `CampaignBanner.vue` を、JS を使わずに PC と SP で文言を切り替えるように書き直す
4. 商品一覧を、課題 1 の `getAllProducts` を使って 5 件表示するようにする
5. もう一度ビルドして、手順 1 の数字と比べる

完成の確認:

- [ ] ハイドレートされる島（`<astro-island`）の数が減っている
- [ ] PC 幅と SP 幅（ブラウザの開発者ツールで切り替え）で、バナーの文言が切り替わる
- [ ] ブラウザの JS を無効にしても、バナーと商品一覧が表示される
- [ ] SP 幅でヘッダーのメニューが開閉する。FAQ が開閉する
- [ ] SP 幅（FAQ が最初の画面に入らない幅）でページを開き直し、開発者ツールの Network タブで、FAQ までスクロールしたときに FAQ の JS が読み込まれることを確認できる（PC 幅だと FAQ が最初から画面に入っていて、すぐ読み込まれることがあります）

## 実務で確かめる

職場のリポジトリで、次のことを調べてみましょう（結果は自分用のメモに。このリポジトリには書かない）。

- [ ] `client:` で検索して、ディレクティブごとの数を数える（例: `grep -rho "client:[a-z]*" src | sort | uniq -c`）
- [ ] その中から 3 つ選び、「本当にハイドレーションが必要か」を Q2 と同じ表で判断する
- [ ] `getStaticPaths` を使っているページを 1 つ選び、取得件数の上限と、今のデータの件数を比べる
- [ ] `astro.config` の `build.format` / `trailingSlash` / `build.inlineStylesheets` / `prefetch` の設定を確認し、それぞれ何のためか説明できるようにする
- [ ] `mounted()` で画面幅を判定しているコンポーネントがあれば、ビルド後の HTML に何が出力されているかを確認する
