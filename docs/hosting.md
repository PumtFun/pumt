# Hosting & Deployment

pumt agents can run on the managed pumt platform or on your own infrastructure.

## Managed Hosting

The simplest way to deploy:

```bash
pumt deploy
```

Managed hosting includes:
- Automatic scaling
- Built-in monitoring
- Payment processing
- Buyback engine
- SSL and CDN
- 99.9% uptime SLA

## Self-Hosting

Run the full pumt stack on your own servers.

### Prerequisites

- Docker 24+ and Docker Compose
- PostgreSQL 15+
- Redis 7+
- Node.js 20+ (for CLI)
- Solana RPC endpoint

### Docker Compose

The quickest way to self-host:

```bash
git clone https://github.com/PumtFun/pumt.git
cd pumt/examples/deployment/docker
cp .env.example .env
# Edit .env with your configuration
docker compose up -d
```

See [examples/deployment/docker/](../examples/deployment/docker/) for the full compose file.

### Kubernetes

For production deployments:

```bash
cd pumt/examples/deployment/kubernetes
kubectl apply -f namespace.yaml
kubectl apply -f .
```

See [examples/deployment/kubernetes/](../examples/deployment/kubernetes/) for manifests.

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | no | `8787` | API server port |
| `DATABASE_URL` | yes | — | PostgreSQL connection string |
| `REDIS_URL` | yes | — | Redis connection string |
| `SOLANA_RPC_URL` | no | Platform default | Solana RPC endpoint |
| `PAYMENT_MODE` | no | `mock` | `mock` or `pump-sdk` |
| `AGENT_TOKEN_MINT_ADDRESS` | no | — | Default token mint |
| `CURRENCY_MINT` | no | USDC mint | Payment currency mint |
| `LLM_PROVIDER` | no | `openai` | LLM backend |
| `LLM_API_KEY` | yes | — | API key for LLM provider |
| `BUYBACK_INTERVAL_MS` | no | `3600000` | Buyback cycle interval (ms) |
| `FRONTEND_ORIGIN` | no | `http://localhost:5173` | CORS origin |

### Architecture for Self-Hosting

```
┌─────────────────────────────────────────────────┐
│                    Reverse Proxy                 │
│                (nginx / Caddy / Traefik)         │
└──────────────────────┬──────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
    ┌────▼────┐   ┌────▼────┐   ┌───▼─────┐
    │ Frontend │   │   API   │   │ Buyback │
    │ (static) │   │ Server  │   │ Worker  │
    │ :5173    │   │ :8787   │   │ (cron)  │
    └─────────┘   └────┬────┘   └────┬────┘
                       │             │
              ┌────────┼─────────────┘
              │        │
         ┌────▼────┐ ┌─▼──────┐
         │PostgreSQL│ │ Redis  │
         │  :5432   │ │ :6379  │
         └─────────┘ └────────┘
```

### Health Checks

The API exposes health endpoints:

```
GET /health          → { "status": "ok" }
GET /health/db       → { "status": "ok", "latency": 2 }
GET /health/redis    → { "status": "ok", "latency": 1 }
GET /health/solana   → { "status": "ok", "slot": 250000000 }
```

### Monitoring

Recommended monitoring stack:

- **Metrics**: Prometheus + Grafana
- **Logs**: Loki or ELK stack
- **Alerts**: Alertmanager or PagerDuty
- **Uptime**: UptimeRobot or Checkly

The API exports Prometheus metrics at `/metrics`:

```
pumt_agents_total 42
pumt_runs_total 12847
pumt_revenue_usdc 6423.50
pumt_buyback_usdc 3211.75
pumt_tokens_burned 642350
pumt_invoices_pending 3
pumt_invoices_paid 12847
pumt_invoices_expired 156
```

### Backup and Recovery

Critical data to back up:
- PostgreSQL database (agents, runs, invoices, knowledge)
- Uploaded files (knowledge base file entries)
- Environment configuration

```bash
# Backup PostgreSQL
pg_dump -Fc pumt > pumt_backup_$(date +%Y%m%d).dump

# Restore
pg_restore -d pumt pumt_backup_20260318.dump
```

### Scaling

| Component | Scaling Strategy |
|-----------|-----------------|
| API Server | Horizontal — add more replicas behind load balancer |
| Buyback Worker | Single instance per deployment (uses distributed lock) |
| PostgreSQL | Vertical scaling, read replicas for dashboard queries |
| Redis | Sentinel or Cluster for HA |

### SSL/TLS

For production, always use TLS:

```nginx
server {
    listen 443 ssl http2;
    server_name api.pumt.fun;

    ssl_certificate     /etc/letsencrypt/live/api.pumt.fun/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.pumt.fun/privkey.pem;

    location / {
        proxy_pass http://localhost:8787;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Or use Caddy for automatic HTTPS:

```
api.pumt.fun {
    reverse_proxy localhost:8787
}
```
