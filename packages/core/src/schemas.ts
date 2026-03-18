import { z } from "zod";

export const identitySchema = z.object({
  name: z.string().min(2).max(64),
  description: z.string().min(4).max(500),
  avatar: z.string().optional(),
});

export const tokenSchema = z.object({
  name: z.string().min(1).max(32),
  symbol: z.string().min(1).max(8),
  description: z.string().min(1).max(200),
  image: z.string().optional(),
});

export const skillSchema = z.object({
  name: z.string().min(2).max(64),
  description: z.string().min(8).max(500),
  instructions: z.string().min(10).max(10000),
  category: z.string().min(1),
  tags: z.array(z.string().max(32)).max(10),
});

export const agentConfigSchema = z.object({
  currency: z.enum(["USDC", "SOL"]),
  priceAmount: z.number().positive(),
  priceLabel: z.string().min(1),
  buybackPercent: z.number().min(0).max(100).default(50),
  environment: z.enum(["mainnet", "devnet"]),
});

export const knowledgeEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  type: z.enum(["text", "url", "file"]),
});

export const createAgentSchema = z.object({
  identity: identitySchema,
  token: tokenSchema,
  skill: skillSchema,
  config: agentConfigSchema,
  knowledge: z.array(knowledgeEntrySchema).default([]),
});

export const pumtConfigSchema = z.object({
  identity: z.object({
    name: z.string().min(2),
    description: z.string().min(4),
    avatar: z.string().optional(),
  }),
  token: z.object({
    name: z.string().min(1),
    symbol: z.string().min(1).max(8),
    description: z.string().min(1),
    image: z.string().optional(),
  }),
  skill: z.object({
    name: z.string().min(2),
    category: z.string().min(1),
    tags: z.array(z.string()).default([]),
  }),
  payment: z.object({
    currency: z.enum(["USDC", "SOL"]),
    pricePerRun: z.number().positive(),
    buybackPercent: z.number().min(0).max(100).default(50),
    environment: z.enum(["mainnet", "devnet"]),
  }),
});
