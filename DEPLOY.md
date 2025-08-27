## Deploying Sunshine Coast Holiday Parks Prototype (Kubernetes)

### Prerequisites
- Kubernetes cluster (AKS/EKS/GKE/k3s/kind)
- kubectl configured
- NGINX Ingress Controller installed
- DNS/hosts pointing `parks.example.local` to your ingress IP (or change host)
- Container registry access (defaults to GHCR via GitHub Actions)

### 1) Build and push images
- Use GitHub Actions: push to `main` to trigger `.github/workflows/docker.yml`.
- Or build locally:
```bash
# backend
docker build -t ghcr.io/<org>/schp-backend:latest backend
docker push ghcr.io/<org>/schp-backend:latest
# frontend
docker build -t ghcr.io/<org>/schp-frontend:latest frontend
docker push ghcr.io/<org>/schp-frontend:latest
```

### 2) Create namespace and secrets
```bash
kubectl apply -f k8s/namespace.yaml
# Edit k8s/secrets.example.yaml with real values then apply
kubectl apply -f k8s/secrets.example.yaml
```

### 3) Deploy components
```bash
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml
```

### 4) Verify
```bash
kubectl -n schp get pods,svc,ingress
```

Add to `/etc/hosts` (for local):
```
<INGRESS_IP> parks.example.local
```

Visit:
- Frontend: http://parks.example.local
- API: http://parks.example.local/api/v1/health

### 5) Initialize database schema
Run the SQL from `backend/sql/init` once:
```bash
kubectl -n schp exec -it statefulset/schp-postgres -- bash -lc "psql -U $POSTGRES_USER -d schp -f -" < backend/sql/init/001_schema.sql
kubectl -n schp exec -it statefulset/schp-postgres -- bash -lc "psql -U $POSTGRES_USER -d schp -f -" < backend/sql/init/002_seed.sql
```

### 6) Configuration notes
- Backend uses secrets from `schp-secrets` (DATABASE_URL, JWT_SECRET, etc.).
- Frontend is built to call `/api/v1` via the ingress path.

### 7) Scale and TLS
```bash
kubectl -n schp scale deploy schp-backend --replicas=3
kubectl -n schp scale deploy schp-frontend --replicas=3
```
Configure TLS via cert-manager and update `k8s/ingress.yaml` accordingly.