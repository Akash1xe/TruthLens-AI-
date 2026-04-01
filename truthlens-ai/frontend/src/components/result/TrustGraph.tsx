import { TrustGraphData } from '../../types/analysis'
import { Card } from '../ui/Card'

type TrustGraphProps = {
  graph: TrustGraphData
}

const NODE_TONE: Record<'low' | 'medium' | 'high', string> = {
  low: '#f87171',
  medium: '#f5c15a',
  high: '#4ade80',
}

const POSITIONS: Record<string, { x: number; y: number }> = {
  twitter: { x: 70, y: 80 },
  telegram: { x: 200, y: 55 },
  blog: { x: 220, y: 175 },
  regional: { x: 360, y: 125 },
  reuters: { x: 520, y: 70 },
  ap: { x: 530, y: 185 },
  snopes: { x: 690, y: 125 },
}

export function TrustGraph({ graph }: TrustGraphProps) {
  return (
    <Card className="result-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Trust Graph</p>
          <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">Information flow between sources</h3>
        </div>
        <div className="flex gap-3 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-400" />Low</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-300" />Medium</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />High</span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <svg viewBox="0 0 760 250" className="min-w-[720px]">
          {graph.edges.map((edge) => {
            const source = POSITIONS[edge.source]
            const target = POSITIONS[edge.target]
            if (!source || !target) return null

            return (
              <line
                key={`${edge.source}-${edge.target}`}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="rgba(245, 240, 230, 0.22)"
                strokeWidth={Math.max(1.5, edge.weight / 28)}
              />
            )
          })}

          {graph.nodes.map((node) => {
            const position = POSITIONS[node.id]
            if (!position) return null

            return (
              <g key={node.id}>
                <circle
                  cx={position.x}
                  cy={position.y}
                  r="28"
                  fill="rgba(9, 9, 9, 0.94)"
                  stroke={NODE_TONE[node.credibility]}
                  strokeWidth="3"
                />
                <text x={position.x} y={position.y + 5} textAnchor="middle" fill="#f5f0e6" fontSize="11" fontWeight="600">
                  {node.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </Card>
  )
}
