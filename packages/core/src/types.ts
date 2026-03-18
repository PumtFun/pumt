export type Currency = "USDC" | "SOL";

export type IdentityConfig = {
  name: string;
  description: string;
  avatar?: string;
};

export type TokenConfig = {
  name: string;
  symbol: string;
  description: string;
  image?: string;
  mint?: string;
};

export type AgentConfig = {
  currency: Currency;
  priceAmount: number;
  priceLabel: string;
  buybackPercent: number;
  environment: "mainnet" | "devnet";
};

export type SkillDefinition = {
  name: string;
  description: string;
  instructions: string;
  category: string;
  tags: string[];
};

export type KnowledgeEntry = {
  id: string;
  title: string;
  content: string;
  type: "text" | "url" | "file";
};

export type Agent = {
  id: string;
  slug: string;
  identity: IdentityConfig;
  token: TokenConfig;
  config: AgentConfig;
  skill: SkillDefinition;
  knowledge: KnowledgeEntry[];
  status: "draft" | "live" | "paused";
  createdAt: string;
  metrics: {
    paidRuns: number;
    revenue: string;
    conversionRate: string;
  };
};

export type Invoice = {
  id: string;
  agentId: string;
  amount: number;
  currency: Currency;
  memo: number;
  startTime: number;
  endTime: number;
  state: "pending" | "paid" | "expired";
  transaction: string;
  mode: "mock" | "pump-sdk";
};

export type RunRecord = {
  id: string;
  agentId: string;
  invoiceId: string;
  status: "queued" | "running" | "completed" | "failed";
  prompt: string;
  result: string;
};

export type DashboardSnapshot = {
  revenue: string;
  paidRuns: number;
  conversionRate: string;
  openInvoices: number;
  recentRuns: RunRecord[];
};

export type BlockType = "identity" | "token" | "skill" | "payment" | "knowledge" | "output";

export type BlockData = {
  blockType: BlockType;
  configured: boolean;
  identity?: IdentityConfig;
  token?: TokenConfig;
  skill?: SkillDefinition;
  payment?: AgentConfig;
  knowledge?: KnowledgeEntry[];
};

export type PumtConfig = {
  identity: IdentityConfig;
  token: Omit<TokenConfig, "mint">;
  skill: Omit<SkillDefinition, "description" | "instructions">;
  payment: {
    currency: Currency;
    pricePerRun: number;
    buybackPercent: number;
    environment: "mainnet" | "devnet";
  };
};
