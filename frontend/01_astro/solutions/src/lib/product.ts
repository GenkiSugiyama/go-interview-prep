/**
 * 課題 1 の模範解答です。
 *
 * 考え方:
 * - CMS の生データは信用しない。境界（このファイル）で一度だけ検証・変換し、
 *   ページ側では Product 型として安全に扱えるようにする（外部 API のレスポンスをドメインモデルに変換するのと同じ）
 * - CMS には取得件数の上限があるので、total を見ながら skip でページを送り、全件取得する
 */
import { getEntries, MAX_LIMIT, type CmsEntry } from './cms'

/** ページで使う商品の形 */
export interface Product {
  slug: string
  name: string
  price: number
  summary: string
  features: string[]
}

export function toProduct(entry: CmsEntry): Product | null {
  const { slug, name, price, summary, features } = entry.fields

  // typeof で絞り込むと、この if の後では slug などが string / number 型になる
  if (typeof slug !== 'string' || slug === '' || typeof name !== 'string' || typeof price !== 'number' || typeof summary !== 'string') {
    // ビルドログに出して、CMS の入力ミスに気づけるようにする
    console.warn(`[product] 必須フィールドが欠けているか、型が違います: ${entry.sys.id}`)
    return null
  }

  return {
    slug,
    name,
    price, // 0 円も正しい値なので、`!price` のような判定で弾かないこと
    summary,
    // 配列の中身も文字列だけに絞る
    features: Array.isArray(features) ? features.filter((f): f is string => typeof f === 'string') : [],
  }
}

export async function getAllProducts(): Promise<Product[]> {
  const entries: CmsEntry[] = []

  for (let skip = 0; ; skip += MAX_LIMIT) {
    const { items, total } = await getEntries({ contentType: 'product', limit: MAX_LIMIT, skip })
    entries.push(...items)
    // 取得し終えたら抜ける。items が空のときも抜けて、無限ループを防ぐ
    if (skip + MAX_LIMIT >= total || items.length === 0) break
  }

  // 型ガード (p): p is Product で、null を除いた Product[] に絞り込む
  return entries.map(toProduct).filter((p): p is Product => p !== null)
}
