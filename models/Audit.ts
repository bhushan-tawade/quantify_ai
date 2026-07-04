export interface ToolInput {
  tool: string;
  plan: string;
  seats: number;
  monthlyCost: number;
}

export interface AuditInput {
  teamSize: number;
  primaryUseCase: string;
  tools: ToolInput[];
}