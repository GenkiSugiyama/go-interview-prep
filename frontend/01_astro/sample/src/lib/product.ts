/**
 * 課題 1 で実装するファイルです。
 * CMS の生データ（CmsEntry）を、ページで使う形（Product）に変換します。
 */
import { getEntries, type CmsEntry } from './cms'

/** ページで使う商品の形 */
export interface Product {
  slug: string
  name: string
  price: number
  summary: string
  features: string[]
}

/**
 * CMS のエントリーを Product に変換します。
 * 必須フィールド（slug / name / price / summary）が欠けている、または型が違う場合は
 * console.warn でエントリーの ID を出したうえで null を返します。
 * features は、配列でなければ空配列として扱います。
 */
export function toProduct(entry: CmsEntry): Product | null {
  // TODO: ここを実装
  return null
}

/**
 * 商品を「全件」取得して Product[] で返します。
 * getEntries は 1 回に最大 MAX_LIMIT 件しか返さないので、skip を使ってページを送ってください。
 * 変換できなかったもの（toProduct が null を返したもの）は除きます。
 */
export async function getAllProducts(): Promise<Product[]> {
  // TODO: ここを実装
  return []
}
