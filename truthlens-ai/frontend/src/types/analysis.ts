export interface Source {
  url: string
  title: string
  trust_score: number
}

export interface FactCheckEvidence {
  title: string
  source: string
  url: string
}

export interface FactCheckClaim {
  claim: string
  status: 'verified' | 'false' | 'unverified'
  evidence: FactCheckEvidence[]
}

export interface FactCheckResult {
  verdict: 'Real' | 'Fake' | 'Uncertain'
  confidence: number
  claims: FactCheckClaim[]
}

export interface ManipulationResult {
  manipulation_score: number
  flags: Array<'clickbait' | 'emotional' | 'biased'>
}

export interface ChainStep {
  source: string
  time: string
  credibility: 'low' | 'medium' | 'high'
}

export interface TrustGraphNode {
  id: string
  label: string
  credibility: 'low' | 'medium' | 'high'
  group: 'social' | 'blog' | 'media' | 'factcheck'
}

export interface TrustGraphEdge {
  source: string
  target: string
  weight: number
}

export interface TrustGraphData {
  nodes: TrustGraphNode[]
  edges: TrustGraphEdge[]
}

export interface AlertResult {
  alert: boolean
  message: string
}

export interface AnalysisResult {
  request_id?: string
  verdict: 'TRUE' | 'FALSE' | 'UNVERIFIED'
  confidence: number
  claims: string[]
  explanation: string
  sources: Source[]
  cached: boolean
  timestamp: string
  input_type?: string
  source_label?: string
  scraped_title?: string
  scraped_domain?: string
  ocr_char_count?: number
  normalized_text?: string
  processing_time_ms: number
}

export interface AdvancedAnalysisResult {
  factCheck: FactCheckResult | null
  manipulation: ManipulationResult | null
  chain: ChainStep[]
  trustGraph: TrustGraphData | null
  alert: AlertResult | null
}

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error'
