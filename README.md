# Student Information System (React + FastAPI + PostgreSQL)

A full-stack **Student CRUD** web application with separate `frontend/` and `backend/` folders, built for practicing **Docker, Kubernetes, Jenkins CI/CD, and AWS**.

## Architecture

```
Browser (http://localhost:3000)
   │
   ▼
[Frontend: React + Vite + Nginx]  (/api/* reverse proxy)
   │
   ▼
[Backend: Python FastAPI + SQLAlchemy]  (port 8000, /health, /api/students)
   │
   ▼
[Database: PostgreSQL 16]  (table: students)
```

## Project Structure

```
.
├── backend/                  # Python FastAPI + SQLAlchemy + Pytest
│   ├── app/
│   │   ├── config.py
│   │   ├── crud.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py         # 'students' table definition
│   │   └── schemas.py
│   ├── tests/
│   │   └── test_students.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # React + React Router + Nginx
│   ├── src/
│   │   ├── api/studentsApi.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── StudentForm.jsx
│   │   └── pages/
│   │       ├── StudentListPage.jsx     # Read / Search / Filter / Delete
│   │       ├── StudentCreatePage.jsx   # Create
│   │       ├── StudentDetailPage.jsx   # Read single student
│   │       └── StudentEditPage.jsx     # Update
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── k8s/                      # Kubernetes manifests (namespace: student-app)
│   ├── namespace.yaml
│   ├── configmap-secret.yaml
│   ├── postgres.yaml
│   ├── backend.yaml
│   ├── frontend.yaml
│   └── ingress.yaml
├── docker-compose.yml
└── Jenkinsfile
```

## Student Table Fields (`students`)

| Column | Type | Notes |
| --- | --- | --- |
| `id` | Integer (PK) | Auto-increment |
| `roll_number` | String(30) | Unique, required |
| `first_name` | String(100) | Required |
| `last_name` | String(100) | Required |
| `email` | String(255) | Unique, required |
| `phone` | String(20) | Optional |
| `date_of_birth` | Date | Optional |
| `course` | String(120) | Required |
| `enrollment_year` | Integer | Required |
| `gpa` | Float | Optional (0.0 – 4.0) |
| `status` | String(20) | `Active`, `Inactive`, or `Graduated` |
| `created_at` / `updated_at` | DateTime(tz) | Auto-managed |

---

## 1. Run with Docker Compose (Recommended)

Make sure Docker Desktop is running, then from the project root run:

```bash
docker compose up --build
```

- **Frontend (React CRUD UI):** http://localhost:3000
- **Backend Swagger Docs:** http://localhost:8000/docs
- **Backend Health Check:** http://localhost:8000/health

Stop containers (keep database data):
```bash
docker compose down
```

Stop and delete database volume:
```bash
docker compose down -v
```

---

## 2. Run Locally Without Docker

### Backend (FastAPI)
Requires Python 3.11+ and a running PostgreSQL instance:

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Run backend unit tests:
```bash
cd backend
pytest -v
```

### Frontend (React)
Requires Node.js 20+:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (Vite proxies `/api` requests to `http://localhost:8000`).

---

## 3. Practice Kubernetes (Minikube / kind / Docker Desktop / EKS)

1. Build the local images (if using Minikube, run `eval $(minikube docker-env)` first; if using kind, run `kind load docker-image ...`):
   ```bash
   docker build -t student-backend:latest ./backend
   docker build -t student-frontend:latest ./frontend
   ```
2. Apply all Kubernetes manifests:
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/configmap-secret.yaml
   kubectl apply -f k8s/postgres.yaml
   kubectl apply -f k8s/backend.yaml
   kubectl apply -f k8s/frontend.yaml
   ```
3. Check pods and services:
   ```bash
   kubectl get all -n student-app
   ```
4. Access the frontend at `http://localhost:30080` (or `minikube service frontend -n student-app`).

---

## 4. Practice Jenkins CI/CD

Create a **Pipeline** job in Jenkins pointing to this repository's `Jenkinsfile`.

- **Default run**: Builds `student-backend` and `student-frontend` Docker images and executes `pytest` inside the backend container.
- **With Registry / AWS ECR**: Enable `PUSH_TO_REGISTRY`, set `DOCKER_REGISTRY` (e.g. `<account-id>.dkr.ecr.us-east-1.amazonaws.com`), and ensure your Jenkins agent has AWS IAM permissions or credentials.
- **With Kubernetes CD**: Enable `DEPLOY_TO_K8S` on a Jenkins agent configured with `kubectl` access to your cluster.

---

## 5. Practice AWS Deployment Ideas

- **EC2 + Docker Compose**: Launch an Ubuntu EC2 instance, install Docker, clone the repo, and run `docker compose up -d --build` (open port 80/3000 in Security Group).
- **Amazon ECR + ECS Fargate / EKS**:
  - Push `backend` and `frontend` images to two separate **Amazon ECR** repositories.
  - Replace the in-cluster PostgreSQL container with **Amazon RDS (PostgreSQL)** and point `DATABASE_URL` in `k8s/configmap-secret.yaml` (or ECS Task Definition secrets) to the RDS endpoint.
  - On EKS, change `k8s/frontend.yaml` Service type to `LoadBalancer` or apply `k8s/ingress.yaml` with the **AWS Load Balancer Controller**.
