export interface ZhihuCommentInfo {
  Content: string
}

export interface ZhihuItem {
  Title: string
  Headline?: string
  ContentType: string
  ContentID: string
  ContentText: string
  Url: string
  CommentCount: number
  VoteUpCount: number
  AuthorName: string
  AuthorAvatar?: string
  AuthorBadge?: string
  AuthorBadgeText?: string
  EditTime: number
  CreateTime?: number
  CommentInfoList?: ZhihuCommentInfo[]
  AuthorityLevel?: string
  RankingScore?: number
}

export interface ZhihuSearchData {
  items: ZhihuItem[]
  fetchedAt: string
  cached?: boolean
}

export interface ZhihuHealth {
  ok: boolean
  hasSecret: boolean
}

export interface AiClaimReview {
  id: string
  verdict: 'expired' | 'disputed' | 'valid'
  reason: string
  patch: string
  confidence: number
  evidence: string[]
}

export interface AiReviewResult {
  overall: string
  claims: AiClaimReview[]
  model: string
  fetchedAt: string
  liveCount: number
  liveItems: Array<{
    id: string
    title: string
    url: string
    date: string
    votes: number
  }>
  cached?: boolean
}

export interface AiReviewPayload {
  query: string
  guideTitle: string
  guideIntro: string
  claims: Array<{ id: string; title: string; oldClaim: string }>
  evidence: Array<{
    id: string
    kind: string
    label: string
    date: string
    text: string
  }>
  liveItems?: Array<{
    title: string
    url: string
    date: string
    votes: number
    excerpt: string
    comment: string
  }>
}

export interface GenericDiff {
  oldQuote: string
  newQuote: string
  change: string
  impact: string
  action: string
  claimType?: 'absolute' | 'scope' | 'fact' | 'experience'
  usefulPart?: string
  severity: 'high' | 'medium' | 'low'
  verdict: 'expired' | 'disputed' | 'valid'
  evidence: string[]
}

export interface GenericSource {
  id: string
  title: string
  url: string
  date: string
  votes: number
  comments: number
  excerpt: string
}

export interface GenericAnalysis {
  id: string
  title: string
  url: string
  query: string
  summary: string
  diffs: GenericDiff[]
  checklist: string[]
  confidence: number
  sources: GenericSource[]
  oldExcerpt: string
  experimental: boolean
  model: string
  createdAt: string
}

async function parseJson(response: Response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `API HTTP ${response.status}`)
  }
  return data
}

export async function fetchZhihuHealth(): Promise<ZhihuHealth> {
  const response = await fetch('/api/zhihu/health', {
    headers: { Accept: 'application/json' },
  })
  const data = await parseJson(response)
  return {
    ok: Boolean(data?.ok),
    hasSecret: Boolean(data?.hasSecret),
  }
}

export async function fetchZhihuSearch(
  query: string,
  sortBy: 'VoteUpCount:desc' | 'EditTime:desc',
  count = 6,
): Promise<ZhihuSearchData> {
  const params = new URLSearchParams({
    query,
    count: String(count),
    sortBy,
  })
  const response = await fetch(`/api/zhihu/search?${params}`, {
    headers: { Accept: 'application/json' },
  })
  const data = await parseJson(response)
  return data.data as ZhihuSearchData
}

export async function fetchAiReview(
  payload: AiReviewPayload,
): Promise<AiReviewResult> {
  const response = await fetch('/api/zhihu/verify', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90_000),
  })
  const data = await parseJson(response)
  return data.data as AiReviewResult
}

export async function fetchGenericAnalysis(id: string): Promise<GenericAnalysis> {
  const response = await fetch(`/api/zhihu/analysis/${encodeURIComponent(id)}`, {
    headers: { Accept: 'application/json' },
  })
  const data = await parseJson(response)
  return data.data as GenericAnalysis
}

export async function analyzePage(payload: {
  title: string
  url: string
  text: string
}): Promise<GenericAnalysis> {
  const response = await fetch('/api/zhihu/analyze-page', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90_000),
  })
  const data = await parseJson(response)
  return data.data as GenericAnalysis
}

export function formatZhihuDate(timestamp: number | undefined) {
  if (!timestamp) return '日期未知'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(timestamp * 1000))
}

export function stripHtml(text: string) {
  return (text || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

export function truncate(text: string, length: number) {
  const clean = stripHtml(text)
  return clean.length > length ? `${clean.slice(0, length)}…` : clean
}
