# 💳 Ledger Web Interface (Next.js)

A modern, type-safe financial dashboard built with the Next.js App Router and Tailwind CSS.

## 🚀 Key Features
* **Server-Side Rendering (SSR):** Utilizes React Server Components to fetch transaction data securely on the server, reducing client-side bundle size and eliminating loading flickers.
* **Dynamic Sorting & Pagination:** State is managed via URL query parameters, allowing for shareable, deep-linked views.
* **NextAuth Integration:** Robust session management using the `CredentialsProvider` and server-side session validation.

## 🚦 Getting Started

### 1. Environment Configuration
Create a `.env.local` file or ensure your Docker environment has:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
NEXTAUTH_SECRET=your_secret_here
NEXTAUTH_URL=http://localhost:3000
```

### 2. Boot the Environment
```bash
docker-compose up
```
