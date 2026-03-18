import type {
  Agent,
  KnowledgeEntry,
  Invoice,
  RunRecord,
  DashboardSnapshot,
} from "@pumt/core";

export interface PumtClientOptions {
  baseUrl?: string;
  timeout?: number;
}

export class PumtClient {
  private baseUrl: string;
  private timeout: number;

  readonly knowledge: KnowledgeNamespace;

  constructor(options: PumtClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? "https://api.pumt.fun";
    this.timeout = options.timeout ?? 30_000;
    this.knowledge = new KnowledgeNamespace(this);
  }

  async listAgents(): Promise<Agent[]> {
    return this.request<Agent[]>("GET", "/api/agents");
  }

  async getAgent(slug: string): Promise<Agent> {
    return this.request<Agent>("GET", `/api/agents/${slug}`);
  }

  async createAgent(payload: {
    identity: Agent["identity"];
    token: Omit<Agent["token"], "mint">;
    skill: Agent["skill"];
    config: Agent["config"];
    knowledge?: Agent["knowledge"];
  }): Promise<Agent> {
    return this.request<Agent>("POST", "/api/agents", payload);
  }

  async createInvoice(
    agentSlug: string,
    options: { prompt: string },
  ): Promise<Invoice> {
    const agent = await this.getAgent(agentSlug);
    return this.request<Invoice>("POST", "/api/invoices", {
      agentId: agent.id,
      prompt: options.prompt,
    });
  }

  async verifyPayment(
    invoiceId: string,
    options: { txSignature: string },
  ): Promise<{ verified: boolean; runId?: string }> {
    return this.request("POST", "/api/payments/verify", {
      invoiceId,
      txSignature: options.txSignature,
    });
  }

  async awaitResult(
    invoiceId: string,
    options?: { pollInterval?: number; timeout?: number },
  ): Promise<RunRecord> {
    const interval = options?.pollInterval ?? 2_000;
    const timeout = options?.timeout ?? 60_000;
    const deadline = Date.now() + timeout;

    while (Date.now() < deadline) {
      const runs = await this.request<RunRecord[]>(
        "GET",
        `/api/runs?invoiceId=${invoiceId}`,
      );

      const completed = runs.find((r) => r.status === "completed");
      if (completed) return completed;

      const failed = runs.find((r) => r.status === "failed");
      if (failed) throw new Error(`Agent run failed: ${failed.result}`);

      await new Promise((resolve) => setTimeout(resolve, interval));
    }

    throw new Error("Timed out waiting for agent result");
  }

  async getDashboard(agentId: string): Promise<DashboardSnapshot> {
    return this.request<DashboardSnapshot>(
      "GET",
      `/api/dashboard/${agentId}`,
    );
  }

  /** @internal */
  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(
          `pumt API error ${res.status}: ${error.error ?? JSON.stringify(error)}`,
        );
      }

      return res.json() as Promise<T>;
    } finally {
      clearTimeout(timer);
    }
  }
}

class KnowledgeNamespace {
  constructor(private client: PumtClient) {}

  async list(agentSlug: string): Promise<KnowledgeEntry[]> {
    const agent = await this.client.getAgent(agentSlug);
    return agent.knowledge;
  }

  async add(agentSlug: string, entry: KnowledgeEntry): Promise<void> {
    await this.client.request(
      "POST",
      `/api/agents/${agentSlug}/knowledge`,
      entry,
    );
  }

  async update(
    agentSlug: string,
    entryId: string,
    updates: Partial<KnowledgeEntry>,
  ): Promise<void> {
    await this.client.request(
      "PATCH",
      `/api/agents/${agentSlug}/knowledge/${entryId}`,
      updates,
    );
  }

  async remove(agentSlug: string, entryId: string): Promise<void> {
    await this.client.request(
      "DELETE",
      `/api/agents/${agentSlug}/knowledge/${entryId}`,
    );
  }
}
