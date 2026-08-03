# SmartEventPortal - Quick Run Guide

## 1. Open Ubuntu

```bash
cd /mnt/d/OneDrive/Desktop/SmartEventPortal
```

---

## 2. Start Jenkins

```bash
sudo systemctl start jenkins
sudo systemctl status jenkins --no-pager
```

Jenkins:
http://localhost:8080

---

## 3. Check Docker

```bash
docker --version
docker ps
docker images
```

---

## 4. Start Minikube

```bash
minikube start
```

Check status

```bash
minikube status
kubectl get nodes
```

---

## 5. Deploy Application

```bash
kubectl apply -f Kubernetes/deployment.yaml
kubectl apply -f Kubernetes/service.yaml
```

---

## 6. Verify Deployment

```bash
kubectl get deployments
kubectl get pods
kubectl get svc
```

---

## 7. Open Application

```bash
minikube service eventportal-service
```

Leave this terminal open.

---

## 8. Jenkins Build

Open

http://localhost:8080

Click

Build Now

Watch

Console Output

Expected stages

- Checkout
- npm install
- Docker Build
- Verify Image
- Tag Image
- Docker Login
- Docker Push
- Kubernetes Deploy

---

## 9. Useful Commands

Pods

```bash
kubectl get pods
```

Services

```bash
kubectl get svc
```

Deployments

```bash
kubectl get deployments
```

Docker Images

```bash
docker images
```

Docker Containers

```bash
docker ps
```

Logs

```bash
kubectl logs <pod-name>
```

Describe Pod

```bash
kubectl describe pod <pod-name>
```

Restart Deployment

```bash
kubectl rollout restart deployment eventportal-deployment
```

Delete Deployment

```bash
kubectl delete -f Kubernetes/deployment.yaml
kubectl delete -f Kubernetes/service.yaml
```

---

## Project Flow

GitHub
↓

Jenkins

↓

Docker Build

↓

Docker Hub

↓

Kubernetes Deployment

↓

Service

↓

Browser
