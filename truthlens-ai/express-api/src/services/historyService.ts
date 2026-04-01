import { PublicAnalysisResponse } from '../types/pipeline'

class HistoryService {
  private readonly history: PublicAnalysisResponse[] = []

  add(entry: PublicAnalysisResponse): void {
    this.history.unshift(entry)
    if (this.history.length > 50) {
      this.history.length = 50
    }
  }

  list(): PublicAnalysisResponse[] {
    return [...this.history]
  }
}

export const historyService = new HistoryService()
