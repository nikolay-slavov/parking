# Sofia P2P Parking Marketplace (Root)

## 📖 Project Overview

This monorepo contains a Peer-to-Peer (P2P) parking marketplace designed to solve the parking shortage in Sofia, Bulgaria. It connects Hosts (who own private spots) with Drivers (who need short-term parking).

## 🤖 AI Assistant (Codex) System Context

- **Domain:** Urban mobility, P2P marketplace, Geo-spatial search.
- **Location Context:** Sofia, Bulgaria. Currency: BGN (Lev). Metric system.
- **Architecture:** Monorepo.
- **Authentication:** AWS Cognito (JWT-based).
- **Database:** PostgreSQL with PostGIS extension for spatial queries.
- **Storage:** AWS S3 (mocked locally via MinIO).

## 📂 Repository Structure

- `/backend`: NestJS REST API (TypeScript).
- `/frontend`: React Native / Expo mobile application (TypeScript).
- `/infrastructure`: AWS CDK Infrastructure as Code (TypeScript).

## 🚀 Local Development Environment Setup

1. Start Local Infrastructure (Docker required):
   ```bash
   docker compose up -d
   ```
   (Runs PostgreSQL+PostGIS on port 5432 and MinIO on port 9000).
2. To stop:
   ```bash
   docker compose down
   ```

## Auth and Users

- Backend authentication uses AWS Cognito JWT validation.
- The backend persists authenticated users in a `users` table (PostgreSQL).
- User roles are DB-backed with enum values `HOST` and `DRIVER`.
- A user can hold both roles at the same time.
