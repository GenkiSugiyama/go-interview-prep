/**
 * ヘッドレス CMS の SDK を真似た、練習用の「にせ CMS クライアント」です。
 * 本物の CMS と同じく、次の性質を持たせています。
 *
 * - fields の型がゆるい（Record<string, unknown>）。中身が正しい保証はない
 * - 1 回で取得できる件数に上限がある（MAX_LIMIT）。上限を超える limit を指定しても、
 *   エラーにはならず MAX_LIMIT 件までしか返らない
 * - total（全件数）を返すので、skip と組み合わせてページを送れる
 *
 * このファイルは変更しないでください。
 */
import products from '../data/products.json'

export interface CmsEntry {
  sys: { id: string }
  fields: Record<string, unknown>
}

export interface GetEntriesParams {
  contentType: 'product'
  /** 取得件数。省略時は DEFAULT_LIMIT、最大 MAX_LIMIT */
  limit?: number
  /** 先頭から何件飛ばすか */
  skip?: number
}

export interface GetEntriesResponse {
  items: CmsEntry[]
  total: number
  skip: number
  limit: number
}

const DEFAULT_LIMIT = 2
export const MAX_LIMIT = 3

const contents: Record<GetEntriesParams['contentType'], CmsEntry[]> = {
  product: products as CmsEntry[],
}

export async function getEntries({
  contentType,
  limit = DEFAULT_LIMIT,
  skip = 0,
}: GetEntriesParams): Promise<GetEntriesResponse> {
  const all = contents[contentType]
  const actualLimit = Math.min(limit, MAX_LIMIT)
  return {
    items: all.slice(skip, skip + actualLimit),
    total: all.length,
    skip,
    limit: actualLimit,
  }
}
