
export interface User {
  id: number;
  username: string;
  password?: string; // Password should not be stored long-term
  name: string;
}

export interface AnalysisResult {
  report: string;
  timestamp: string;
}
