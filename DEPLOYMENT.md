# Deployment Guide

This guide outlines how to deploy the project to Render (Backend) and Vercel (Frontend).

## 1. Environment Variables

### Render Environment Variables (Backend)
Add the following variables to your Render Web Service:
- `PORT` = `5000` (Render will assign this dynamically, but good to have)
- `NODE_ENV` = `production`
- `MONGO_URI` = (Your MongoDB connection string)
- `JWT_SECRET` = (Your secure random string)
- `JWT_EXPIRES_IN` = `7d`
- `FRONTEND_URL` = (Your deployed Vercel URL, e.g., `https://your-app.vercel.app`)
- `GEMINI_API_KEY` = (Your Gemini API Key)
- `HUGGINGFACE_API_KEY` = (Your HuggingFace API Key)
- `UPLOAD_DIR` = `uploads`

**Optional Variables:**
- `REDIS_URL` = (Omit for prototype)
- `CHROMA_URL` = (Omit for prototype)

### Vercel Environment Variables (Frontend)
Add the following variable to your Vercel Project:
- `VITE_API_URL` = (Your deployed Render backend URL, e.g., `https://your-backend.onrender.com`)

---

## 2. Deploying without Redis and Chroma (Prototype)
For the prototype, Redis and Chroma are completely optional. 
- You do **not** need to provide `REDIS_URL` or `CHROMA_URL` in your Render environment variables.
- The backend will gracefully fall back to MongoDB for vector search and safely skip Redis operations, logging "Redis disabled" and "Chroma disabled" on startup.

---

## 3. Deployment Steps

### Backend (Render)
1. Create a new **Web Service** on Render and connect your repository.
2. Set the **Root Directory** to `backend`.
3. Set the **Build Command** to `npm install`.
4. Set the **Start Command** to `npm start`.
5. Add the environment variables listed above.
6. Deploy the service and copy the provided Render URL (e.g., `https://your-backend.onrender.com`).

### Frontend (Vercel)
1. Create a new **Project** on Vercel and connect your repository.
2. The framework preset should be automatically detected as **Vite**.
3. Set the **Root Directory** to the root of the project (if not default).
4. Add the `VITE_API_URL` environment variable using your Render URL.
5. Deploy the project and copy the provided Vercel URL.
6. **Important**: Go back to Render and update the `FRONTEND_URL` environment variable with your Vercel URL, then manually redeploy the backend to update CORS.

---

## 4. Troubleshooting CORS and Cookies

If the frontend cannot communicate with the backend after deployment:

1. **CORS Errors**: 
   - Ensure the `FRONTEND_URL` environment variable in Render exactly matches your Vercel URL, without a trailing slash (e.g., `https://my-app.vercel.app`).
   - Check the network tab in your browser's developer tools for blocked requests. The backend is configured to log blocked CORS origins.

2. **Authentication / Cookie Issues**:
   - The backend uses cookie and token-based authentication. Ensure the frontend requests are made with `withCredentials: true` (which is already configured in `src/api/axios.js`).
   - In production (`NODE_ENV=production`), cookies are set with `secure: true` and `sameSite: "none"`. This requires both the frontend and backend to be served over HTTPS, which Vercel and Render handle automatically.
   - If testing locally against a deployed backend, browsers may block third-party cookies if the local site is HTTP and the backend is HTTPS.

3. **Backend Health Check**:
   - Visit `https://your-backend.onrender.com/health` in your browser. It should return `{"success":true,"message":"Backend running"}`.
