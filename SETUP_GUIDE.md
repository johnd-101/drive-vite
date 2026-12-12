# DriveThru - Install & Setup + Vercel Deploy Guide

## 1. Unzip
Unzip drivethru-project.zip and cd into it.

## 2. Install
npm install

## 3. Run locally
npm run dev
-> http://localhost:5173

## 4. Deploy to Vercel

### Dashboard (Recommended)
1. Push to GitHub:
   git init
   git add .
   git commit -m "DriveThru v1"
   git branch -M main
   git remote add origin https://github.com/YOURNAME/drivethru.git
   git push -u origin main

2. Go to vercel.com/new -> Import Git repo -> drivethru
3. Build Command: npm run build
   Output Dir: dist
   Framework: Vite
4. Deploy - you get https://drivethru-xxx.vercel.app

### CLI
npm i -g vercel
vercel login
vercel
vercel --prod

## 5. Real backend next
- Replace mock data in App.tsx with Supabase/Firebase
- Email: replace emailModal with Resend API
- Payments: integrate PayFast webhook

## 6. Env example
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
