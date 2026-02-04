# Stock Analysis Platform

A full-stack stock analysis web application built with React, Vite, TailwindCSS, Node.js, Open AI,Express, Prisma, and PostgreSQL.
Provides real-time stock data, AI-driven diagnostics, batch processing, and intelligent chat features.

---

## 🌍 Live Demo

* ✅ Frontend: [Coming Soon]
* ✅ Backend API: [Coming Soon]

---

## ✨ Features

* **Authentication**
  * User registration and login
  * JWT authentication with secure tokens
  * Password hashing with bcryptjs
  * Protected routes and API endpoints
  * Permission-based access control
  
* **Stock Management**
  * Browse and search stocks by symbol, name, industry, sector
  * Real-time stock data from FMP API
  * View stock details and financial metrics
  * Filter by exchange and sector
  * Pagination support (10, 25, 50, 100 items per page)
  * Virtualized rendering for large datasets
  * Add stocks to favorites
  
* **Stock Analysis**
  * One-click single stock analysis
  * Batch processing for multiple stocks
  * Comprehensive financial data collection
  * Vector storage in Pinecone
  * Success/failure tracking and reporting
  
* **AI Diagnostic Chat**
  * Intelligent Q&A based on vector database
  * Pinecone semantic search integration
  * Real-time conversation history
  * Context-aware responses
  
* **Frontend**
  * React 19.2.0 with Vite
  * TailwindCSS 4.1.18 for styling
  * React Router for navigation
  * React Query for data management
  * react-window for virtualization
  * recharts for data visualization
  
* **Backend**
  * Node.js + Express 5.2.1
  * Prisma ORM 5.15.0
  * PostgreSQL database
  * REST API with CORS
  * Comprehensive error handling
  * JWT-based authentication

---

## 🧰 Tech Stack

### Frontend

* **Framework & Build**
  * React 19.2.0 - UI library with latest features
  * Vite - Fast build tool with HMR
  * JSX - Component templating
  
* **Routing & State**
  * React Router 6.22.3 - Client-side routing
  * React Query 5.90.20 - Server state management, caching, synchronization
  * Context API - Global state management (Auth, Tasks)
  * Custom Hooks - useCallback, useMemo for optimization
  
* **Styling**
  * TailwindCSS 4.1.18 - Utility-first CSS framework
  * Responsive design - Mobile-first approach
  * Dark theme support
  
* **UI Components & Libraries**
  * react-window 2.2.6 - Virtual scrolling for large lists
  * recharts 2.15.4 - Data visualization and charts
  * axios - HTTP client with interceptors
  * dayjs - Lightweight date manipulation
  
* **Performance & Optimization**
  * Code splitting with Vite
  * Component lazy loading
  * Memoization (useMemo, React.memo)
  * Callback optimization (useCallback)
  * Debounced search (1000ms)
  * Image optimization
  
* **Development Tools & Type Safety**
  * ESLint + eslint-plugin-react-hooks - Code quality and React best practices
  * Vite 7.2.4 - Fast dev server with HMR
  * Vite plugin for React - JSX support
  * Vite plugin for TailwindCSS - CSS-in-JS integration
  * @types/react & @types/react-dom - TypeScript definitions
  * eslint-plugin-react-refresh - React Fast Refresh support
  * React DevTools compatible

### Backend

* **Runtime & Framework**
  * Node.js - Server runtime
  * Express 5.2.1 - Web framework
  * ES6+ Modules - Modern JavaScript
  
* **Database & ORM**
  * PostgreSQL - Relational database
  * Prisma ORM 5.15.0 - Type-safe database abstraction layer
  * @prisma/client 5.15.0 - Generated Prisma client
  * prisma CLI 5.15.0 - Schema and migrations management
  * Prisma Migrations - Schema versioning and evolution
  * Connection pooling - Efficient database connections
  * Prisma Studio - Visual database explorer
  
* **Authentication & Security**
  * JWT (jsonwebtoken) - Token-based authentication
  * bcryptjs - Password hashing (10+ salt rounds)
  * CORS - Cross-origin resource sharing
  * Helmet - Security headers middleware
  * express-validator - Input validation & sanitization
  * Rate limiting - Request throttling
  
* **API & External Services**
  * REST API - RESTful endpoint design
  * axios - HTTP client for FMP API
  * node-fetch - Fetch API implementation
  * FMP API - Financial data provider
  * Pinecone - Vector database for AI
  
* **Data Processing**
  * Vector embeddings - AI/ML integration
  * Batch processing - Bulk data operations
  * Data transformation - Format conversions
  * Error handling - Comprehensive try-catch
  
* **Development & Deployment**
  * nodemon - Auto-reload during development
  * Environment variables - Configuration management
  * Logging - Error tracking and debugging
  * CORS middleware - API security
  
* **Utilities**
  * dotenv - Environment variable loading and management
  * Response handlers - Consistent API response formatting
  * Token utilities - JWT generation, verification, validation
  * Password utilities - Hashing, validation, encryption

### AI & ML Technologies

* **Pinecone Vector Database**
  * Semantic search capabilities
  * Vector embeddings storage
  * Similarity matching
  * Scalable indexing
  
* **LLM Integration** (Optional)
  * OpenAI API - Language models (if integrated)
  * Prompt engineering
  * Conversation history management

### DevOps & Deployment

* **Version Control**
  * Git/GitHub - Source code management
  * Branch strategy - Feature/develop/main
  
* **CI/CD** (Optional)
  * GitHub Actions - Automated testing
  * Docker - Containerization
  * Docker Compose - Multi-container orchestration
  
* **Cloud Platforms**
  * Vercel - Frontend hosting
  * Railway/Heroku - Backend hosting
  * AWS RDS/Railway - Database hosting
  
* **Monitoring & Logging** (Optional)
  * Error tracking - Sentry integration
  * Performance monitoring - APM tools
  * Log aggregation - CloudWatch/ELK

### Data & APIs

* **External APIs**
  * Financial Modeling Prep (FMP) API
    * Stock quotes and prices
    * Company profiles and fundamentals
    * Income statements and financial ratios
    * Key metrics and valuation data
  
* **Vector Store**
  * Pinecone API
    * Vector indexing and search
    * Metadata storage
    * Real-time updates

---

## 📁 Project Structure

### Frontend

```
frontend_react/
├─ src/
│ ├─ components/
│ │ ├─ LoadingScreen.jsx     # Loading component
│ │ ├─ Navbar.jsx            # Navigation bar
│ │ ├─ ProtectedRoute.jsx    # Protected route wrapper
│ │ └─ StockRow.jsx          # Individual stock row component
│ ├─ config/
│ │ ├─ api.js                # API endpoints configuration
│ │ └─ routeConfig.jsx       # Route configuration
│ ├─ hooks/
│ │ ├─ useAuthState.js       # Authentication state hook
│ │ ├─ usePermissionChanges.js # Permission changes hook
│ │ └─ useStockData.js       # Stock data hook
│ ├─ pages/
│ │ ├─ BatchDataProcessingPage.jsx # Batch processing
│ │ ├─ Dashboard.jsx         # Main dashboard
│ │ ├─ ForgotPassword.jsx    # Password recovery
│ │ ├─ Login.jsx             # Login page
│ │ ├─ Register.jsx          # Registration page
│ │ ├─ Profile.jsx           # User profile
│ │ ├─ MyFavorites.jsx       # Favorite stocks
│ │ ├─ StockAnalysisPage.jsx # Single stock analysis
│ │ ├─ StockDetail.jsx       # Detailed stock view
│ │ ├─ StockDiagnosisChat.jsx # AI chat interface
│ │ └─ StockList.jsx         # Stock listing with search
│ ├─ services/
│ │ ├─ apiService.js         # API service layer
│ │ ├─ AuthContext.jsx       # Authentication context
│ │ ├─ StockContext.jsx      # Stock data context
│ │ └─ tokenService.js       # Token management
│ ├─ utils/
│ │ ├─ stockUtils.js         # Stock utility functions
│ │ └─ formatters.js         # Data formatting utilities
│ ├─ styles/
│ │ └─ index.css             # Global styles
│ ├─ App.jsx
│ └─ main.jsx
├─ index.html
├─ package.json
├─ vite.config.js
└─ eslint.config.js
```

### Backend

```
backend_nodejs/
├─ src/
│ ├─ controllers/
│ │ ├─ aiController.js       # AI and analysis endpoints
│ │ ├─ authController.js     # Authentication logic
│ │ ├─ bulkDataController.js # Bulk data operations
│ │ ├─ mlModelController.js  # ML model endpoints
│ │ ├─ stockController.js    # Stock data endpoints
│ │ └─ userController.js     # User management
│ ├─ routes/
│ │ ├─ aiRoutes.js           # AI service routes
│ │ ├─ authRoutes.js         # Authentication routes
│ │ ├─ bulkDataRoutes.js     # Bulk data routes
│ │ ├─ mlModelRoutes.js      # ML model routes
│ │ ├─ stockRoutes.js        # Stock routes
│ │ └─ userRoutes.js         # User routes
│ ├─ services/
│ │ ├─ aiDialogService.js    # AI dialog management
│ │ ├─ bulkDataService.js    # Bulk data service
│ │ ├─ incomeStatementService.js # Income data
│ │ ├─ pineconeService.js    # Vector DB service
│ │ ├─ stockAnalysisService.js # Analysis logic
│ │ └─ vectorService.js      # Vector operations
│ ├─ models/
│ │ └─ bulkDataModel.js      # Data models
│ ├─ middleware/
│ │ ├─ authMiddleware.js     # Authentication middleware
│ │ └─ errorHandler.js       # Error handling
│ ├─ validators/
│ │ └─ inputValidation.js    # Input validation
│ ├─ utils/
│ │ ├─ passwordUtils.js      # Password utilities
│ │ ├─ prismaClient.js       # Prisma client
│ │ └─ tokenUtils.js         # Token utilities
│ ├─ app.js                  # Express app setup
│ └─ server.js               # Server entry point
├─ prisma/
│ ├─ schema.prisma           # Database schema
│ └─ migrations/             # Database migrations
├─ package.json
└─ .env.example
```

---

## 📊 Database Schema

### Core Tables

* **stock_list** - Stock basic information (symbol, exchange, company name)
* **stock_profiles** - Company profiles (CEO, sector, industry, website)
* **stock_quotes** - Real-time quotes (price, volume, market cap)
* **stock_key_metrics** - Financial metrics (PE ratio, dividend, beta)
* **stock_income_statements** - Income data (revenue, net income)
* **stock_ratios** - Financial ratios (debt-to-equity, ROE, ROA)
* **users** - User accounts and authentication
* **user_permissions** - User access control

---

## ⚙️ Installation & Local Development

### Frontend

1. Clone the repository:

```bash
git clone <repository-url>
cd StockAnalysis/frontend_react
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cat > .env.local << EOF
VITE_API_BASE_URL=http://localhost:8000
EOF
```

4. Run frontend locally:

```bash
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

---

### Backend

1. Navigate to backend directory:

```bash
cd StockAnalysis/backend_nodejs
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cat > .env << EOF
DATABASE_URL=postgresql://user:password@localhost:5432/stock_analysis
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
FMP_API_KEY=your_fmp_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=stock-analysis
EOF
```

4. Setup database:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Start backend server:

```bash
npm run dev
```

Backend runs on: [http://localhost:8000](http://localhost:8000)

---

### Prerequisites

* Node.js 16+
* PostgreSQL 12+
* npm or yarn
* FMP API key
* Pinecone API key

---

## 🚀 Deployment Guide

### Frontend Deployment (Vercel)

1. Push code to GitHub repository
2. Login to Vercel dashboard
3. Click "Import Project" and select your repository
4. Set framework preset: **Vite**
5. Add environment variable:

```
VITE_API_BASE_URL=https://your-backend-url
```

6. Click "Deploy"

### Backend Deployment (Railway/Heroku)

1. Create project on Railway/Heroku
2. Connect GitHub repository
3. Set root directory:

```
/backend_nodejs
```

4. Add environment variables:

```
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
FMP_API_KEY=your_api_key
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=stock-analysis
NODE_ENV=production
```

5. Deploy

### Database (Railway/AWS RDS)

1. Create PostgreSQL database instance
2. Copy connection string
3. Update `DATABASE_URL` in backend environment variables

---

## 🎯 API Endpoints

### Authentication
```
POST   /api/auth/register      - User registration
POST   /api/auth/login         - User login
POST   /api/auth/refresh       - Refresh token
POST   /api/auth/logout        - User logout
```

### Stock Data
```
GET    /api/bulk-data/stocks   - Get stocks with search & pagination
GET    /api/bulk-data/stats    - Get statistics
GET    /api/bulk-data/stocks/:symbol - Get stock details
```

### Analysis
```
POST   /api/ai/analyze-single  - Analyze single stock
POST   /api/ai/process-all     - Batch process all stocks
POST   /api/ai/diagnose        - AI diagnostic chat
```

### Data Sync
```
POST   /api/bulk-data/sync/stock-list - Sync stock list
POST   /api/bulk-data/sync/profiles   - Sync profiles
POST   /api/bulk-data/sync/quotes     - Sync quotes
```

---

## 📌 Usage

* **View Stocks** - Browse stock list with search and filtering
* **Search** - Find stocks by symbol, name, sector (1000ms debounce)
* **Filter** - Filter by exchange, sector, price range
* **Pagination** - Choose 10, 25, 50, or 100 items per page
* **Stock Details** - Click stock to view comprehensive information
* **Analyze** - Click "Analyze" to process stock data
* **Batch Process** - Process all stocks to Pinecone database
* **AI Chat** - Ask questions about stocks via AI diagnostic chat
* **Favorites** - Add stocks to your favorites list

---

## 🔐 Authentication

* JWT token-based authentication
* Secure password hashing with bcryptjs
* HttpOnly cookie storage (optional)
* Token refresh mechanism
* Protected API endpoints

---

## ⚡ Performance Features

* **Frontend**
  - React Query intelligent caching
  - Virtual scrolling with react-window
  - Component memoization
  - Debounced search (1000ms)
  - Code splitting with Vite
  
* **Backend**
  - Efficient Prisma queries
  - Connection pooling
  - Request validation
  - Error handling and logging
  - CORS and security headers

---

## 🛠 Development

### Available Commands

**Frontend:**
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

**Backend:**
```bash
npm run dev              # Development mode with nodemon
npm run start           # Production mode
npm run prisma:generate # Generate Prisma client
npm run prisma:migrate  # Run migrations
npm run prisma:studio   # Open Prisma Studio
```

---

## 📝 Environment Variables

### Required Variables

**Frontend (.env.local):**
- `VITE_API_BASE_URL` - Backend API URL

**Backend (.env):**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- `FMP_API_KEY` - Financial Modeling Prep API key
- `PINECONE_API_KEY` - Pinecone vector database key
- `PINECONE_INDEX` - Pinecone index name

---

## 📚 Additional Resources

* [Prisma Documentation](https://www.prisma.io/docs/)
* [React Documentation](https://react.dev/)
* [Express Guide](https://expressjs.com/)
* [TailwindCSS Docs](https://tailwindcss.com/docs)
* [FMP API Docs](https://financialmodelingprep.com/developer/docs)
* [Pinecone Docs](https://docs.pinecone.io/)

