# Premium E‑Commerce (Frontend + Backend)

Production‑ready, mobile‑first e‑commerce web application with modern UI, animations, admin inventory management, WhatsApp checkout, and Cloudinary signed uploads.

## Tech Stack
- Frontend: Vite + React, React Router, Tailwind CSS, Framer Motion, Axios
- Backend: NestJS, MongoDB (Mongoose), JWT (Admin auth), Cloudinary (signed uploads)
- Hosting: Frontend → Vercel/Netlify, Backend → Render/Railway, DB → MongoDB Atlas, Media → Cloudinary

## Monorepo Structure
- Backend: [backend](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend)
- Frontend: [frontend](file:///c:/Users/31882/OneDrive/Desktop/yrae1/frontend)

## Environment Variables
- Backend: [backend/.env.example](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/.env.example)
- Frontend: [frontend/.env.example](file:///c:/Users/31882/OneDrive/Desktop/yrae1/frontend/.env.example)

Backend (.env):
- MONGO_URI
- JWT_SECRET
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- ADMIN_EMAIL
- ADMIN_PASSWORD
- CORS_ORIGIN
- PORT
- LOAD_MOCK_PRODUCTS

Frontend (.env):
- VITE_API_URL
- VITE_WHATSAPP_NUMBER

## Backend APIs
- Base URL: `/api`
- Auth
  - POST `/api/auth/login` → body `{ email, password }` → `{ token }`
    - Controller: [AuthController](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/auth/auth.controller.ts)
    - Service: [AuthService](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/auth/auth.service.ts)
- Products
  - GET `/api/products` → public list of active products
  - GET `/api/products/:id` → public product details
  - GET `/api/products/admin` → admin list (requires Bearer token)
  - POST `/api/products` → create product (admin)
  - PUT `/api/products/:id` → update product (admin)
  - DELETE `/api/products/:id` → delete product (admin)
    - Module: [ProductsModule](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/products/products.module.ts)
    - Controller: [ProductsController](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/products/products.controller.ts)
    - Service: [ProductsService](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/products/products.service.ts)
    - Schema: [Product](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/products/product.schema.ts)
- Cloudinary
  - POST `/api/cloudinary/signature` → returns `{ cloudName, apiKey, timestamp, signature }` (admin only)
    - Module: [CloudinaryModule](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/cloudinary/cloudinary.module.ts)
    - Controller: [CloudinaryController](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/cloudinary/cloudinary.controller.ts)
    - Service: [CloudinaryService](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/cloudinary/cloudinary.service.ts)

## Data Models
- Admin: [admin.schema.ts](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/auth/admin.schema.ts)
- Product: [product.schema.ts](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/products/product.schema.ts)

## Cloudinary Signed Upload Flow
1. Frontend admin requests signature: POST `/api/cloudinary/signature` with `{ folder, public_id? }` using Bearer token.
2. Backend returns `signature`, `timestamp`, `cloudName`, `apiKey`.
3. Frontend uploads directly to `https://api.cloudinary.com/v1_1/{cloudName}/auto/upload` with form data:
   - `file`, `timestamp`, `api_key`, `signature`, `folder`.
4. Cloudinary returns `secure_url` which is stored in product `images[]` or `videos[]`.

Frontend uploader: [MediaUploader](file:///c:/Users/31882/OneDrive/Desktop/yrae1/frontend/src/components/MediaUploader.tsx)

## WhatsApp Checkout
- Modal collects Name, Phone, Address, Quantity
- Opens `https://wa.me/{VITE_WHATSAPP_NUMBER}?text=...` with product details and customer info
- Component: [CheckoutModal](file:///c:/Users/31882/OneDrive/Desktop/yrae1/frontend/src/components/CheckoutModal.tsx)

## Local Development
Backend
1. Copy backend/.env.example → backend/.env and fill values
2. Install: `cd backend && npm install`
3. Typecheck & lint: `npm run typecheck && npm run lint`
4. Build: `npm run build`
5. Run dev: `npm run start:dev`
   - Entry: [main.ts](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/main.ts)
   - App: [AppModule](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/app.module.ts)
   - CORS: env `CORS_ORIGIN` supports multiple origins via comma
   - Seeding: Admin and optional mock products via [SeedService](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/seed/seed.service.ts)

Frontend
1. Copy frontend/.env.example → frontend/.env and set `VITE_API_URL` and `VITE_WHATSAPP_NUMBER`
2. Install: `cd frontend && npm install`
3. Typecheck & lint: `npm run typecheck && npm run lint`
4. Dev: `npm run dev` → http://localhost:5173

## Deployment Guide (Free)
MongoDB Atlas
- Create free cluster, get connection string, set `MONGO_URI`

Cloudinary
- Create free account, set `CLOUDINARY_*` in backend `.env`

Backend (Render)
- New Web Service → Connect repo
- Build Command: `npm install && npm run build`
- Start Command: `node dist/main.js`
- Environment: set all backend envs
- Auto Deploy: enable

Backend (Railway)
- New Project → Node.js
- Build: `npm install && npm run build`
- Start: `node dist/main.js`
- Variables: set backend envs

Frontend (Vercel)
- New Project → Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment: `VITE_API_URL=https://your-backend-host/api`, `VITE_WHATSAPP_NUMBER=...`

Frontend (Netlify)
- Build Command: `npm run build`
- Publish directory: `dist`
- Environment: same as above

## UI/UX Highlights
- Animated hero, page transitions, hover scale on product cards
- Rounded corners, soft palette, consistent typography
- Auto‑playing product video (muted, loop, responsive, pauses off‑screen)
  - Detail page: [ProductDetail](file:///c:/Users/31882/OneDrive/Desktop/yrae1/frontend/src/pages/ProductDetail.tsx)

## Notes
- Secrets are never exposed to the frontend
- Admin routes require JWT Bearer token
- CORS configured in backend: [main.ts](file:///c:/Users/31882/OneDrive/Desktop/yrae1/backend/src/main.ts)

