export type InputType = 'text' | 'image' | 'url' | 'voice' | 'pdf'
export type FinalVerdict = 'TRUE' | 'FALSE' | 'UNVERIFIED'
export type ClaimVerdict = 'SUPPORTS' | 'CONTRADICTS' | 'INSUFFICIENT'

export interface AIRequest {
  text: string | null
  type: InputType
  url?: string | null
  request_id: string
}

export interface ClaimResult {
  claim: string
  verdict: ClaimVerdict
  evidence_summary: string
}

export interface SourceResult {
  url: string
  title: string
  trust_score: number
}

export interface AIResponse {
  request_id: string
  verdict: FinalVerdict
  confidence: number
  claims: string[]
  explanation: string
  sources: SourceResult[]
  input_type: string
  source_label: string
  ocr_char_count?: number
  scraped_title?: string
  scraped_domain?: string
  normalized_text?: string
  processing_time_ms: number
}

export interface PublicAnalysisResponse extends AIResponse {
  cached: boolean
  timestamp: string
}

export interface AnalyzeInput {
  text: string | null
  type: InputType
  url?: string | null
}

export interface NewsContentPayload {
  title: string
  content: string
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

export interface FactCheckResponse {
  verdict: 'Real' | 'Fake' | 'Uncertain'
  confidence: number
  claims: FactCheckClaim[]
}

export interface ManipulationResponse {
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

export interface TrustGraphResponse {
  nodes: TrustGraphNode[]
  edges: TrustGraphEdge[]
}

export interface AlertResponse {
  alert: boolean
  message: string
}
