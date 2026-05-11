# 🎯 SETUP INSTRUCTIONS - READ THIS FIRST!

## What I've Built For You

I've created a complete collaborative whiteboard application with:

✅ Authentication (Clerk)
✅ Real-time collaboration (Liveblocks)
✅ Database (Convex)
✅ Modern UI with sidebar & topbar
✅ Board management (create, delete, favorite)
✅ Drawing tools (rectangle, circle, text, notes, pencil)
✅ Organization management
✅ Real-time cursors and presence

## 🚨 CRITICAL: What You MUST Do Before Running

### 1. Get Clerk API Keys

1. Go to: https://dashboard.clerk.com/
2. Create account / Sign in
3. Create a new application OR use existing
4. Go to **"API Keys"** section
5. Copy these two values:
   - `Publishable key` (starts with `pk_test_...`)
   - `Secret key` (starts with `sk_test_...`)
6. Open `.env.local` file and paste them:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
   CLERK_SECRET_KEY=sk_test_YOUR_KEY_HERE
   ```

### 2. Create Clerk JWT Template (SUPER IMPORTANT!)

**This step is critical - the app won't work without it!**

1. In Clerk Dashboard, click **"JWT Templates"** in sidebar
2. Click **"New template"** button
3. Select **"Convex"** from the list (or choose Blank)
4. Name it: `convex` (exactly this name!)
5. In the Claims section, add:
   ```json
   {
     "aud": "convex"
   }
   ```
6. Click **"Apply Changes"** and **"Save"**

### 3. Get Liveblocks Secret Key

1. Go to: https://liveblocks.io/
2. Sign up for free account
3. Create a new project
4. Go to **"API Keys"** section
5. Copy the **Secret key** (starts with `sk_...`)
6. Open `.env.local` file and paste it:
   ```env
   LIVEBLOCKS_SECRET_KEY=sk_YOUR_KEY_HERE
   ```

### 4. Your `.env.local` Should Look Like This:

```env
# Convex (already configured - don't change)
CONVEX_DEPLOYMENT=dev:cheerful-setter-4
NEXT_PUBLIC_CONVEX_URL=https://cheerful-setter-4.convex.cloud

# Clerk - PASTE YOUR KEYS HERE
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxx

# Liveblocks - PASTE YOUR KEY HERE
LIVEBLOCKS_SECRET_KEY=sk_xxxxxxxxxxxxxxxxxxxxx
```

## 🚀 How to Run the App

### Open TWO Terminals

**Terminal 1 - Start Convex (Database):**

```bash
npx convex dev
```

Leave this running!

**Terminal 2 - Start Next.js (Web App):**

```bash
pnpm run dev
```

### Open Browser

```
http://localhost:3000
```

## 🎉 Using the App

1. You'll be redirected to sign-in page
2. Sign up with your email
3. Create an organization from the sidebar
4. Click "New Board" to create your first board
5. Use the toolbar to draw:
   - Select tool (arrow) - move things
   - Rectangle, Circle - draw shapes
   - Text - add text
   - Sticky Note - add notes
   - Pencil - free drawing
6. Share the board URL with others for real-time collaboration!

## ❌ Common Errors & Fixes

### Error: "Cannot read properties of null (reading 'matches')"

**Fix:** Run `pnpm install` again

### Error: Clerk 404 for Convex tokens

**Fix:** You didn't create the JWT template! Go back to step 2 above.

### Error: TypeScript can't find modules

**Fix:** Restart TypeScript server in VS Code:

- Press `Ctrl+Shift+P`
- Type "TypeScript: Restart TS Server"
- Press Enter

### Error: Liveblocks auth failed

**Fix:** Check your `LIVEBLOCKS_SECRET_KEY` is correct in `.env.local`

## 📝 Project Structure

```
app/
  (auth)/           - Sign in/up pages
  (dashboard)/      - Main dashboard with boards list
  board/[id]/       - Canvas for drawing
  api/              - API routes for Liveblocks

components/
  canvas/           - Drawing components and toolbar
  ui/               - Reusable UI components
  sidebar.tsx       - Left navigation
  topbar.tsx        - Top header
  board-card.tsx    - Board card component

convex/
  schema.ts         - Database tables
  boards.ts         - Board operations
  organizations.ts  - Organization operations
```

## 🎨 Features Included

- ✅ User authentication (Clerk)
- ✅ Organization creation
- ✅ Board creation/deletion
- ✅ Favorite boards
- ✅ Search boards
- ✅ Drawing tools (5 types)
- ✅ Real-time collaboration
- ✅ Modern sidebar & topbar
- ✅ Responsive design
- ✅ Clean, minimal UI

## 🔒 Security

- All routes protected by middleware
- JWT authentication with Clerk
- Convex enforces authorization
- Liveblocks requires valid session

## 📞 Need Help?

If something doesn't work:

1. Check you completed ALL steps above
2. Make sure both terminals are running
3. Check the console for error messages
4. Try restarting both servers

---

**Made with ❤️ using Next.js, Convex, Clerk, and Liveblocks**
