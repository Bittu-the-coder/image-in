# Workspace - Collaborative Whiteboard

A real-time collaborative whiteboard application similar to Eraser.io, built with Next.js, Convex, Clerk, and Liveblocks.

## 🚀 Features

- **Real-time Collaboration**: Multiple users can work on the same board simultaneously
- **Organizations & Teams**: Create organizations and invite team members
- **Multiple Boards**: Create unlimited boards per organization
- **Drawing Tools**: Rectangle, Circle, Text, Sticky notes, Pencil/freehand drawing
- **Board Management**: Create, rename, delete, favorite, and search boards
- **Modern UI**: Clean, minimalist design with modern sidebar and topbar
- **Authentication**: Secure authentication with Clerk
- **Database**: Real-time database with Convex

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Convex
- **Authentication**: Clerk
- **Real-time Collaboration**: Liveblocks
- **UI Components**: shadcn/ui + Tailwind CSS
- **TypeScript**: Full type safety

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Update `.env.local` with your API keys:

```env
# Convex (already configured)
CONVEX_DEPLOYMENT=dev:cheerful-setter-4
NEXT_PUBLIC_CONVEX_URL=https://cheerful-setter-4.convex.cloud

# Clerk - Get from https://dashboard.clerk.com/
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Liveblocks - Get from https://liveblocks.io/dashboard
LIVEBLOCKS_SECRET_KEY=your_liveblocks_secret_key
```

### 3. Configure Clerk JWT Template (IMPORTANT!)

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Navigate to **JWT Templates**
3. Click **New template** → Select **Convex**
4. Name it `convex`
5. Add this claim: `{"aud": "convex"}`
6. Save the template

Without this step, you'll get 404 errors when trying to authenticate!

### 4. Run the Application

**Terminal 1 - Start Convex:**

```bash
npx convex dev
```

**Terminal 2 - Start Next.js:**

```bash
pnpm run dev
```

**Open browser:** `http://localhost:3000`

## 📝 What to Run

```bash
# First terminal - Convex backend
npx convex dev

# Second terminal - Next.js frontend
pnpm run dev
```

That's it! Visit http://localhost:3000

## 🎯 Getting Started

1. **Sign up** with your email
2. **Create an organization** from the sidebar
3. **Create your first board**
4. **Start drawing** with the toolbar tools
5. **Invite team members** to collaborate in real-time

## 📁 Project Structure

```
app/
├── (auth)/              # Authentication pages
├── (dashboard)/         # Dashboard with boards
├── board/[boardId]/     # Canvas workspace
components/
├── canvas/              # Drawing tools
├── ui/                  # UI components
convex/
├── schema.ts            # Database schema
├── organizations.ts     # Organization logic
├── boards.ts            # Board logic
```

## 🐛 Troubleshooting

**TypeScript errors?** Restart TS server: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

**Clerk 404 errors?** Make sure you've created the Convex JWT template (see step 3 above)

**Can't see real-time updates?** Check your Liveblocks secret key is correct

## 📧 Support

Open a GitHub issue for help!
