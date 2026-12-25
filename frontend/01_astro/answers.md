# 01. Astro の基本: 解答

## Q1. このログはどこに出る？

| ログ | 出る場所 | 理由 |
| --- | --- | --- |
| ① frontmatter | ビルド時のターミナル | frontmatter はビルド時に Node.js で実行される。ブラウザには送られない |
| ② `<script>` | ブラウザのコンソール | `.astro` の `<script>` はバンドルされてブラウザで実行される |
| ③ `Counter` の `created()` | **両方** | `client:load` の部品も、まずビルド時に SSR で HTML になる（ここで 1 回）。そのあとブラウザでハイドレートされるときにもう 1 回動く |
| ④ `Counter` の `mounted()` | ブラウザのコンソール | `mounted()` は SSR では動かない。ブラウザでハイドレートされたときだけ動く |
| ⑤ `Label` の `mounted()` | **どこにも出ない** | `Label` には `client:*` がないので、ブラウザで Vue として動かない。SSR では `mounted()` は動かない |

押さえどころ:

- ③ のように「ビルド時とブラウザの両方で動くコード」があるので、`created()` や `data()` の中で `window` を触るとビルドが失敗します
- ⑤ は「書いたのに動かない」バグとして実務でもよく出会います。**`client:*` がない Vue コンポーネントは、ただのテンプレート**だと考えましょう
- `npm run dev` のときは、① や ③ のサーバー側のログは**ページを開くたびに**ターミナルに出ます（開発サーバーはリクエストごとにページを描画するため）

## Q2. `client:*` は必要？

| コンポーネント | 必要？ | 理由 | ディレクティブ |
| --- | --- | --- | --- |
| `SiteHeader` | 必要 | `@click` で `isOpen` が変わる（SP のメニュー開閉） | `client:load`（FV にあり、すぐ操作されるため） |
| `HeroSection` | **不要** | props を表示するだけ。イベントも `mounted()` もない | なし |
| `CampaignBanner` | 今のコードでは必要（でも直すべき） | `mounted()` で画面幅を調べている。ただし、やりたいことは「画面幅で文言を変える」だけなので CSS でできる（Q3） | 直した後はなし |
| `ProductCard` | **不要** | props を表示するだけ。リンクは普通の `<a>` なので JS は要らない | なし |
| `FaqAccordion` | 必要 | `@click` で `openIndex` が変わる | `client:visible`（ページ下部にあり、見えるまで JS は要らないため） |

補足:

- `ProductCard` は一覧で複数並ぶので、`client:load` を付けると**カードの数だけ島ができ、カードごとに props が HTML に埋め込まれます**。数が多いページほど影響が大きくなります
- `SiteHeader` は、PC ではメニューボタンが表示されないので `client:media="(width < 768px)"` にする手もあります。ただし、ヘッダーは今後 PC でも動きが追加されやすい部品なので、`client:load` のままにする判断も妥当です。**「なぜそのディレクティブにしたか」を説明できれば正解**です
- `client:visible` の部品は、見えた瞬間に JS の読み込みが始まります。FV にある部品に付けると、表示されてから操作できるまでに遅れが出るので注意します

## Q3. `CampaignBanner` の HTML

1. **SP 用の文言**（「今なら 30 日間無料」）が入ります。ビルド時（SSR）は `mounted()` が動かず、`isPc` は `data()` の初期値 `false` のままだからです
2. PC でも、最初は SP 用の短い文言が表示され、JS が読み込まれてハイドレートされた瞬間に PC 用の長い文言に**切り替わります**。文言の長さが違うので高さが変わり、下のコンテンツがずれる（**CLS**: レイアウトのずれ）ことがあります。また、検索エンジンが最初の HTML だけを読むと、PC 用の文言は見えません
3. `mounted()` が一度も動かないので、**PC でもずっと SP 用の文言**のままになります。`client:load` を外すだけでは直りません
4. 両方の文言を HTML に出しておき、**CSS のメディアクエリで表示を切り替えます**。これなら JS が要らず、`client:*` を外せます（模範解答: `solutions/src/components/CampaignBanner.vue`）

「JS で画面幅を判定して `v-if` で出し分ける」のが本当に必要なのは、**PC と SP で DOM の構造や動きがまったく違い、両方を HTML に出すと重すぎる**ような場合に限られます。
その場合でも、ビルド時に何を出力するか（どちらのレイアウトを初期状態にするか）を意識して決めます。

## Q4. この `getStaticPaths` の問題点は？

1. **`params` の値が数値**になっている。Astro の `params` の値は文字列（または `undefined`）でなければならず、数値を渡すとビルドがエラーで止まります。`String(...)` で変換するか、CMS 側で文字列の slug を持たせます
2. **`limit: 100` 固定で、ページネーションがない**。記事が 100 件を超えると、101 件目以降のページが生成されず、エラーにもならないので気づけません。`total` と `skip` で全件取得します
3. **データを検証していない**。`number` がない記事があると `params.id` が `undefined` になり、ビルドが失敗したり意図しない URL になったりします。`title` も `as string` でごまかしているだけで、欠けていても気づけません。境界で型ガード付きの変換関数を通します（課題 1 の `toProduct` と同じ考え方）
4. **大きなデータをハイドレートする部品に渡している**。`ArticleBody` に `client:load` を付けて `body`（本文のリッチテキスト）を渡しているので、本文のデータが props として HTML に**もう一度**埋め込まれ、HTML が大きくなります。本文の表示は普通は静的なので、ハイドレーション自体が不要なことが多いです
5. （細かい点）`ArticleBody` の import がない。`props` に CMS のエントリーを丸ごと渡しているので、ページで使うフィールドが分かりにくい（変換済みのドメインモデルを渡すほうが読みやすい）

## Q5. 商品が 3 件しか表示されない

1. にせ CMS（`cms.ts`）の `getEntries` は、`limit` に `MAX_LIMIT`（3）より大きい値を指定しても、**エラーにせず 3 件までしか返しません**。`index.astro` は 1 回しか呼んでいないので、最初の 3 件だけが表示されます
2. エラーにならず、ビルドも成功し、表示も「それらしく」見えるからです。件数が少ないうちは上限に届かないので、**データが増えたある日、突然一部が消える**形で起こります。本物の CMS でも、取得件数の上限は同じように働くことが多いので、API の仕様（既定値と最大値）を必ず確認しましょう
3. 次の 2 件です。
   - `p004`: `slug` がない。`String(undefined)` で `"undefined"` という文字列になり、リンク先が `/products/undefined` になる
   - `p006`: `price` が文字列 `"1500"`。今の `Number(...)` ならたまたま 1500 になるが、`"1,500"` のような値だと `NaN` になり「月額 NaN 円」と表示される

   `String(...)` や `Number(...)` で**型を合わせるだけでは、不正なデータを隠してしまう**ことが分かります。課題 1 のように、検証して除外（または失敗）させましょう

## Q6. 出力形式と URL

1. `dist/products/light.html` に出力されます（`build.format: 'file'` のため。`'directory'` なら `dist/products/light/index.html`）
2. `build.format: 'file'` では、ビルド時の `Astro.url.pathname` が `/products/light.html` のように **`.html` 付き**になるためです。取り除かないと、canonical URL が `https://example.com/products/light.html` になり、実際にリンクしている `/products/light` と食い違います。canonical がずれると、検索エンジンに意図しない URL を正規の URL として伝えてしまいます（06 で詳しく扱います）
3. トップページ（`src/pages/index.astro`）のビルド時の pathname は `/index.html` です。`.html` を取るだけだと `/index` になり、canonical URL が `https://example.com/index` になってしまいます。正しくは `https://example.com/` です

   これは、この教材を作るときに実際にビルドして見つかったバグです。**下層ページだけ確認して、トップページの canonical を見落とす**のはよくある失敗なので、canonical を変更したときは、トップページ・下層ページ・動的ルートのページをそれぞれ `dist/` の HTML で確認しましょう

   ```bash
   grep -o 'rel="canonical" href="[^"]*"' dist/index.html dist/products/light.html
   ```

## 課題 1: 商品詳細ページを `getStaticPaths` で生成する

模範解答: [`solutions/src/lib/product.ts`](solutions/src/lib/product.ts)、[`solutions/src/pages/products/[slug].astro`](solutions/src/pages/products/[slug].astro)

ポイント:

- `typeof` で 1 つずつ確かめると、TypeScript がその後の型を絞り込んでくれるので、`as` が要らなくなります
- `price` の判定を `if (!price)` にすると、**0 円の非営利団体プランが除外されてしまいます**。「値がない」と「値が 0 / 空文字」を区別しましょう
- `getAllProducts` のループは、`skip + limit >= total` で終わります。念のため `items.length === 0` でも抜けるようにしておくと、CMS の挙動が想定と違っても無限ループになりません
- `filter((p): p is Product => p !== null)` の `p is Product` がないと、TypeScript は `filter` の後も `(Product | null)[]` だと考えます
- 課題 2 まで終えてビルドすると、`console.warn` が **2 回ずつ**出ます。`getStaticPaths` とトップページの両方で `getAllProducts` を呼んでいて、CMS への問い合わせも 2 回ずつ行われているためです。ページが多いサイトでは、ビルド時間や CMS の API 制限に効いてくるので、取得結果をモジュール内でキャッシュする方法もあります

発展の答え（例）:

- 失敗させるなら、`toProduct` で `console.warn` する代わりに `throw new Error(...)` します。ビルドが止まるので、不正なデータは本番に出ません
- ただし、**1 件の入力ミスでサイト全体の更新（ほかの急ぎの修正も含めて）が止まる**ことになります。お知らせや商品のように「1 件欠けても致命的ではない」データは警告にとどめ、料金表のように「欠けると誤った情報になる」データは失敗させる、のように**データの重要度で決める**のが現実的です。どちらにするかはチームで合意しておきましょう

## 課題 2: ハイドレーションを見直して JS を減らす

模範解答: [`solutions/src/pages/index.astro`](solutions/src/pages/index.astro)、[`solutions/src/components/CampaignBanner.vue`](solutions/src/components/CampaignBanner.vue)

変更点（Q2・Q3 の答えのとおり）:

| コンポーネント | 変更前 | 変更後 |
| --- | --- | --- |
| `SiteHeader` | `client:load` | `client:load`（そのまま） |
| `HeroSection` | `client:load` | なし |
| `CampaignBanner` | `client:load` + `mounted()` で判定 | なし + CSS で切り替え |
| `ProductCard` × 件数 | `client:load` | なし |
| `FaqAccordion` | `client:load` | `client:visible` |

確かめること:

- ハイドレートされる島は、変更前は 7 個（ヘッダー 1、FV 1、バナー 1、カード 3、FAQ 1）、変更後は 2 個（ヘッダー、FAQ）になります（商品は 5 件に増えたのに、島は減ります）
- 作成時に手元で測った値の例です（バージョンや環境で多少変わります）

  | | 変更前 | 変更後 |
  | --- | --- | --- |
  | 島の数 | 7 | 2 |
  | `dist/_astro/*.js` の合計 | 104K | 92K |
  | `dist/index.html` のサイズ | 約 14.1KB（商品 3 件） | 約 12.8KB（商品 5 件） |

- JS の合計サイズの減り方は、思ったより小さいかもしれません。**Vue 本体はヘッダーと FAQ のために引き続き必要**だからです。一方で、HTML に埋め込まれる props や、ブラウザがハイドレーションに使う処理時間は、島の数に応じて減ります
- 「ページの JS をゼロにする」には、残った島も Vue をやめて `<script>` で書く必要があります。どこまでやるかは、**効果（数字）と保守のしやすさのバランス**で決めます。05 で、Lighthouse を使って効果を測る方法を扱います
