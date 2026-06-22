# Deployment Guide

This guide explains how to deploy the IndustrialBrain application to Vercel (Frontend) and Render (Backend).

## 1. Environment Variables

### Backend Required Variables
These variables must be set in your Render web service environment configuration:
- `PORT` (e.g., 5000)
- `MONGODB_URI` (Your MongoDB Atlas connection string)
- `JWT_SECRET` (A strong random string for signing JWT tokens)
- `SESSION_SECRET` (A strong random string for session data)
- `REDIS_URL` (Redis server URL)
- `OPENWEATHER_API_KEY` (OpenWeather API Key)
- `HUGGINGFACE_API_KEY` (Hugging Face API Key)
- `OPENAI_API_KEY` (OpenAI API Key)
- `CLOUDINARY_CLOUD_NAME` (Cloudinary Cloud Name)
- `CLOUDINARY_API_KEY` (Cloudinary API Key)
- `CLOUDINARY_API_SECRET` (Cloudinary API Secret)
- `FRONTEND_URL` (The deployed Vercel URL, e.g., https://your-frontend.vercel.app)

### Frontend Required Variables
These variables must be set in your Vercel project environment settings:
- `VITE_API_URL` (The deployed Render backend URL, e.g., https://your-backend.onrender.com/api)
- `VITE_SOCKET_URL` (The deployed Render backend URL, e.g., https://your-backend.onrender.com)
- `VITE_GOOGLE_CLIENT_ID` (Google OAuth Client ID)

## 2. Deploying Backend on Render
1. Create a new **Web Service** on Render and connect your GitHub repository.
2. Select the `backend` directory as the **Root Directory** (or if your repo is a monorepo, configure the build settings appropriately).
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. In the **Environment** section, add all the backend environment variables listed above.
4. Click **Deploy**.

## 3. Deploying Frontend on Vercel
1. Create a new Project on Vercel and import your GitHub repository.
2. Ensure the Framework Preset is set to **Vite**.
3. In the **Environment Variables** section, add the frontend variables listed above.
4. Keep the default build and output settings (Build Command: `npm run build`, Output Directory: `dist`).
5. Click **Deploy**.

## 4. Running Locally
To run the project locally, you will need to clone the repository and set up the environment variables in both the frontend and backend directories.

### Backend
1. Navigate to the `backend` directory: `cd backend`
2. Copy the example env file: `cp .env.example .env`
3. Fill in the `.env` file with your local or development keys.
4. Install dependencies: `npm install`
5. Start the server: `npm run dev`

### Frontend
1. Navigate to the root directory (frontend): `cd .`
2. Copy the example env file: `cp .env.example .env`
3. Fill in the `.env` file with your local keys.
4. Install dependencies: `npm install`
5. Start the development server: `npm run dev`

## 5. Security Note: Rotating Secrets
If you have previously committed any secrets (like API keys or database URLs) to your Git repository:
1. **Regenerate the keys immediately** in the respective provider dashboards (MongoDB, Cloudinary, OpenAI, etc.).
2. The old keys should be considered compromised even if you delete them from the code, as they remain in the Git history.
3. Once regenerated, place the new keys exclusively in your `.env` files or your hosting provider's environment settings.

No secrets were detected in the recent git history during our sweep, but this remains a best practice.
