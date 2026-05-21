# 📈 Scalable Task Manager REST API with Multi-Tenant RBAC

A robust, enterprise-grade decoupled Full-Stack Task Management system built using **Node.js/Express (MVC Architecture)** on the backend and **React (Vite Engine)** on the frontend. This application implements **Role-Based Access Control (RBAC)** to safely separate data access between standard platform users and administrators.

---

## 🔗 Live System Access Links
* **🌐 Live Production Client Gateway:** [https://prime-trade-ai-assignment-iota.vercel.app/](https://prime-trade-ai-assignment-iota.vercel.app/)
* **📑 Comprehensive Technical Submission Report (PDF):** [Google Drive Document Link](https://drive.google.com/file/d/1B9aRAF6S1ZbozQVk-Y6qRD4FEtwv2f0Q/view?usp=sharing)

---

## 🛠️ Assignment Requirements Checklist Compliance Matrix

| Deliverable Target Requirement | Implementation Technical Profile Status | Verification |
| :--- | :--- | :---: |
| **Scalable REST API Endpoints** | Node.js Express controllers structured via scalable Model-View-Controller patterns. | **✅ Complete** |
| **Secure Authentication Layer** | JSON Web Tokens (JWT) storage matching server-side bcrypt asymmetric password hashing. | **✅ Complete** |
| **Role-Based Access Control** | Custom route-interception middleware implementing context boundaries across clearances. | **✅ Complete** |
| **Database Persistence Layer** | MongoDB Atlas Cloud multi-tenant document schema models handled via Mongoose ODM. | **✅ Complete** |
| **Production Frontend UI** | Responsive Single Page Application (SPA) utilizing optimization hooks (`useState`, `useEffect`). | **✅ Complete** |
| **Public Cloud Deployments** | Split-architecture hosting orchestration on **Vercel** (Client UI) and **Render** (Core API Core Engine). | **✅ Complete** |

---

## 🏗️ Core Architectural Highlights

### 🔒 1. Role-Based Access Control (RBAC) Mechanics
The database layer enforces deep multi-tenant data isolation dynamically using validation rules verified during route requests:
* **Standard User Profile (`user`):** Completely sandboxed interface. When requesting entries, the backend applies an explicit data filter using the account's unique `Object_ID` token signature. Users can only view, create, or modify their own workflows. Any attempt to cross-access other records triggers a `403 Forbidden` response.
* **Admin Root Control Profile (`admin`):** Access to master metrics. The backend routing controllers bypass atomic filters to fetch cross-user database rows. It aggregates all active system workflows onto a unified dashboard grid, displaying records side-by-side with their assigned creator's name and meta-attributes.

### 🗂️ 2. Production-Grade API Versioning Strategy
To prevent breaking changes and ensure backward compatibility as feature layers expand, the routing layout isolates specific development cycles into explicit routing scopes:
```text
backend/routes/
├── v1/
│   ├── authRoutes.js  --> Active (Handles session generation, registration, and credential security)
│   └── taskRoutes.js  --> Active (Enforces atomic validation schemas on core entity CRUD workflows)
└── v2/
    └── staging.js     --> Configured Placeholder (Reserved for upcoming system updates)
