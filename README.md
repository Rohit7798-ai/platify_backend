# 🌱 Plantify Backend API (`@plantify/server`)

> High-performance, scalable Node.js + Express + TypeScript backend powering the **Plantify** AI platform. Provides plant identification, disease diagnosis, botanical chat assistance, user collection management, and smart gardening utilities.

---

## 🚀 Tech Stack

- **Runtime & Language:** Node.js (ESM), TypeScript (~5.8)
- **Framework:** Express.js v4
- **Database & Auth:** Supabase (PostgreSQL, Supabase JS SDK v2, Auth Admin API)
- **AI Integrations:** NVIDIA API / OpenAI / Google Gemini AI
- **Security & Performance:** Helmet, CORS, Compression, Express Rate Limit, JWT Authentication
- **File Uploads:** Multer, Sharp (Image compression & processing)

---

## 📁 Project Structure

```
platify_backend/
├── src/
│   ├── app.ts                 # Express application setup, security middleware, SPA routing
│   ├── main.ts                # Application entry point & HTTP server setup
│   ├── config/                # Environment variables & runtime configurations
│   ├── common/                # Shared utilities, global error handling & middleware
│   └── modules/
│       ├── auth/              # User authentication, registration & JWT sessions
│       ├── plants/            # AI Plant identification & disease diagnosis
│       ├── collection/        # User plant collection management
│       ├── scans/             # Scan history & diagnostic logs
│       ├── chat/              # Botanical AI conversational assistant
│       ├── tools/             # Utilities (Light meter, watering calculator, soil guide)
│       └── compat/            # SPA & legacy compatibility routing
├── .env.example               # Sanitized environment variable template
├── tsconfig.json              # TypeScript compilation setup
├── check-db.js                # Database connectivity & Supabase user check script
└── package.json               # Dependencies & npm scripts
```

---

## 📋 API Endpoints Reference

### 🌐 System & Health
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server uptime, timestamp, environment status |

### 🔐 Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Register a new user profile |
| `POST` | `/api/v1/auth/signin` | Authenticate user & receive JWT session |
| `POST` | `/api/v1/auth/refresh` | Refresh JWT authentication token |
| `GET` | `/api/v1/auth/me` | Fetch active user profile |

### 🌿 Plant AI & Identification (`/api/v1/plants`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/plants/identify` | AI image identification of plant species |
| `POST` | `/api/v1/plants/diagnose` | AI plant disease & care diagnosis |
| `GET` | `/api/v1/plants` | Query plant database |
| `GET` | `/api/v1/plants/:id` | Get detailed plant care specs |

### 🪴 User Collection (`/api/v1/collection`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/collection` | List user's saved plants |
| `POST` | `/api/v1/collection` | Add new plant to user collection |
| `PUT` | `/api/v1/collection/:id` | Update plant care schedule or notes |
| `DELETE` | `/api/v1/collection/:id` | Remove plant from collection |

### 📸 Scans History (`/api/v1/scans`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/scans` | Fetch history of plant scans |
| `GET` | `/api/v1/scans/:id` | Get detailed scan report |

### 💬 Botanical AI Chat (`/api/v1/chat`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/chat` | Send prompt to Botanical AI care assistant |

### 🛠️ Smart Gardening Tools (`/api/v1/tools`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/tools/light-meter` | Estimate light requirements |
| `POST` | `/api/v1/tools/watering-calculator` | Calculate custom watering schedules |
| `GET` | `/api/v1/tools/soil-guide` | Soil mix recommendations |
| `POST` | `/api/v1/tools/toxicity-checker` | Check pet/human toxicity |

---

## 🛠️ Getting Started

### Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Supabase Account**: PostgreSQL database & Auth service

### 1. Clone Repository

```bash
git clone https://github.com/Rohit7798-ai/platify_backend.git
cd platify_backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and configure your secrets:

```bash
cp .env.example .env
```

Edit `.env` with your actual service credentials:

```env
PORT=8000
NODE_ENV=development
NVIDIA_API_KEY=your_nvidia_api_key
JWT_SECRET=your_jwt_secret_32_chars_long
JWT_REFRESH_SECRET=your_jwt_refresh_secret_32_chars_long

SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

VITE_API_URL=http://localhost:8000/api/v1
```

> ⚠️ **Security Note:** Never commit your `.env` file to version control. It is ignored by `.gitignore`.

---

## 🏃 Running the Application

### Development Mode

Runs the app with live hot-reloading using `tsx`:

```bash
npm run dev
```

### Production Build & Execution

Compile TypeScript to JavaScript (`dist/`) and launch the production server:

```bash
npm run build
npm start
```

### Check Database Connection

Verify your Supabase connection and user profiles:

```bash
node check-db.js
```

---

## 🛡️ Security & Best Practices

- **Security Headers:** Configured via `helmet` to protect against cross-site scripting (XSS), clickjacking, and mime-sniffing.
- **Strict CORS Policy:** Restricted origins based on environment settings.
- **Tiered Rate Limiting:** Separate rate-limiting rules for general API routes and heavy AI endpoints (`/identify`, `/diagnose`, `/chat`).
- **Input Validation:** Zod schema validation on API payloads.

---

## 📄 License

Private & Proprietary. All rights reserved.
