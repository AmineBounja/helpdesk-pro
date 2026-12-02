# Helpdesk Pro — Plateforme ITSM de gestion des incidents IT

Application full-stack complète de **gestion des incidents IT, suivi SLA et support multi-rôles**, construite avec **Spring Boot 4.1.2 (Java 25)**, **Spring Security + JWT**, **Spring Data JPA**, **Flyway**, **PostgreSQL 17** et **React + TypeScript + Material UI 9**.

---

## Fonctionnalités principales

- **Authentification JWT & Contrôle d'accès (`EMPLOYEE`, `AGENT`, `ADMIN`)**
  - Connexion, inscription collaborateur, jeton Bearer HS256 stateless, protection des routes côté API et interface.
- **Cycle de vie complet des tickets (`HD-XXXX`)**
  - Création avec calcul automatique de l'échéance **SLA** selon la catégorie et la priorité (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
  - Statuts : `OPEN`, `IN_PROGRESS`, `WAITING_USER`, `RESOLVED`, `CLOSED`.
  - Assignation aux techniciens support, filtrage avancé (statut, priorité, catégorie, mes tickets, non assignés, hors SLA, recherche par clé ou objet).
- **Échanges & Notes internes**
  - Fil de discussion sur chaque ticket avec **notes internes** réservées aux agents et administrateurs (invisibles pour les collaborateurs, contrôlé côté API).
- **Tableau de bord ITSM & Administration**
  - KPIs en temps réel (tickets ouverts, en cours, résolus, taux de respect SLA, répartition par statut et priorité).
  - Administration complète des **catégories & SLA** et des **utilisateurs / rôles / départements**.

---

## Démarrage rapide (Windows PowerShell)

### Option A — Lancement en 1 clic (mode `dev` H2 sans configuration PostgreSQL)
```powershell
cd "C:\Users\Y Store\Documents\helpdesk"
.\start-helpdesk.ps1
```

### Option B — Lancement manuel dans deux terminaux

**Terminal 1 — Backend (`http://localhost:8083`)** :
```powershell
cd "C:\Users\Y Store\Documents\helpdesk\backend"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```
*(Pour utiliser PostgreSQL 17 sur le port `5433`, créez la base `helpdesk`, renseignez `DB_USERNAME`/`DB_PASSWORD` dans `backend/.env` ou en variables d'environnement, puis lancez `.\mvnw.cmd spring-boot:run` sans le profil `dev` ; Flyway appliquera `V1__init_schema.sql` automatiquement.)*

**Terminal 2 — Frontend (`http://localhost:5175`)** :
```powershell
cd "C:\Users\Y Store\Documents\helpdesk\frontend"
npm install
npm run dev
```

- **Interface web** : `http://localhost:5175`
- **API & Swagger** : `http://localhost:8083/swagger-ui.html`
- **Santé API** : `http://localhost:8083/api/health`

---

## Comptes de démonstration (connexion 1-clic sur `/login`)

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **ADMIN** (`Administrateur SI`) | `admin@helpdesk.local` | `Admin@2026` |
| **AGENT** (`Technicien Support`) | `agent@helpdesk.local` | `Agent@2026` |
| **AGENT** (`Réseau & Sécurité`) | `karim@helpdesk.local` | `Agent@2026` |
| **EMPLOYEE** (`Collaborateur`) | `employe@helpdesk.local` | `Employe@2026` |

---

## Tests et build

```powershell
# Backend (JUnit 5 + Mockito + MockMvc)
cd "C:\Users\Y Store\Documents\helpdesk\backend"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
.\mvnw.cmd test

# Frontend (TypeScript + Vite)
cd "C:\Users\Y Store\Documents\helpdesk\frontend"
npm run build
```
