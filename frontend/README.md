# Google Calendar Frontend

React + TypeScript + Vite frontend with shadcn/ui components and custom fetch helper.

## 📋 Tech Stack

- **React** 18 - UI library
- **TypeScript** 5.9 - Type safety
- **Vite** 7.2 - Build tool & dev server
- **Tailwind CSS** 3.4 - Styling
- **shadcn/ui** - UI components
- **React Router** 7.13 - Routing
- **date-fns** 4.1 - Date formatting

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Frontend will be available at: **http://localhost:3000**

**IMPORTANT:** Backend must be running on `http://localhost:5000`!

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   └── select.tsx
│   │   ├── CreateEventDialog.tsx  # Modal for creating events
│   │   └── EventsList.tsx         # Events list with grouping
│   ├── contexts/
│   │   └── AuthContext.tsx        # Centralized auth state
│   ├── pages/
│   │   ├── LoginPage.tsx          # Google OAuth login
│   │   └── DashboardPage.tsx      # Main dashboard with events
│   ├── lib/
│   │   ├── api.ts                 # Custom fetch helper + API calls
│   │   └── utils.ts               # Utility functions
│   ├── App.tsx                    # Routing + AuthProvider
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Global styles + Tailwind
├── public/
│   └── vite.svg
├── index.html                     # HTML template
├── package.json
├── tailwind.config.js             # Tailwind configuration
├── tsconfig.json                  # TypeScript config
├── vite.config.ts                 # Vite config
└── README.md
```

## ✨ Features

### Auth Context
- ✅ Centralized authentication state
- ✅ Automatic user fetching on app load
- ✅ Auto-redirect based on auth status
- ✅ Shared user state across components

### Custom Fetch Helper
- ✅ **NO external npm packages** for fetch
- ✅ Automatic cookie handling
- ✅ JSON response parsing
- ✅ Error handling
- ✅ Automatic token refresh on expiration
- ✅ Request timeout
- ✅ Type-safe API calls

### Pages

#### Login Page (`/`)
- Google OAuth login button
- Auto-redirect to dashboard if already logged in
- Error handling

#### Dashboard Page (`/dashboard`)
- Auto-redirect to login if not authenticated
- User info display
- Events list (1, 7, or 30 days)
- Date range selector
- Create new event button
- Refresh button (auto-syncs with Google Calendar)
- Logout button

### Components

#### EventsList
- Displays events grouped by day (1-7 days) or week (30 days)
- Shows: event name, start/end time, duration, description
- Sorted by start time
- Description truncated to 2 lines with hover tooltip
- Empty state when no events

#### CreateEventDialog
- shadcn/ui Dialog modal
- Fields: event name, date, start time, end time, description
- **Smart validation:**
  - End time disabled until start time selected
  - End time must be after start time
  - Auto-reset end time if start time changes
  - Real-time validation feedback
- **24-hour time format** (Croatian locale)
- Required field validation
- Loading states

## 🔐 Authentication Flow

### 1. Login
```
User opens / (LoginPage)
  → Clicks "Sign in with Google"
  → Frontend calls api.getOAuthUrl()
  → User redirected to Google OAuth
  → User authorizes app
  → Google redirects to backend callback
  → Backend sets HttpOnly cookies (accessToken, refreshToken)
  → Backend redirects to /dashboard
  → Frontend AuthContext loads user
  → Dashboard displays
```

### 2. Protected Routes
```
User opens /dashboard
  → AuthContext checks if user exists
  ├─ User = null → Redirect to /
  └─ User exists → Show dashboard
```

### 3. Automatic Token Refresh
```
User makes API call
  → accessToken expired (15 min)
  → Backend returns { code: 'TOKEN_EXPIRED' }
  → Frontend catches error
  → Automatically calls /auth/refresh
  → Backend verifies refreshToken
  → Backend sets new accessToken cookie
  → Frontend retries original request
  → ✅ Success (seamless for user!)
```

### 4. Session Expiration
```
refreshToken expires (7 days)
  → Backend returns { code: 'REFRESH_TOKEN_EXPIRED' }
  → Frontend catches error
  → Redirect to / (login page)
  → User must login again
```

## 📡 API Integration

### Custom Fetch Helper

**Location:** `src/lib/api.ts`

**Features:**
- Automatic `credentials: 'include'` for cookies
- JSON content-type headers
- Request timeout (30s default)
- Error handling with retry logic
- Type-safe responses

**Example:**
```typescript
// Automatically handles:
// - Sending cookies
// - Parsing JSON
// - Refreshing token if expired
// - Error handling

const events = await api.getEvents(7);
```

### API Methods

```typescript
api.getOAuthUrl()           // Get Google OAuth URL
api.getCurrentUser()        // Get current user (from AuthContext)
api.logout()                // Logout user
api.getEvents(days)         // Get events (auto-syncs with Google!)
api.createEvent(data)       // Create new event
```

### Error Handling

Frontend automatically handles these backend error codes:

| Code | Action |
|------|--------|
| `TOKEN_EXPIRED` | Auto refresh & retry |
| `NO_ACCESS_TOKEN` | Auto refresh & retry |
| `INVALID_TOKEN` | Auto refresh & retry |
| `REFRESH_TOKEN_EXPIRED` | Redirect to login |
| `NO_REFRESH_TOKEN` | Redirect to login |
| `INVALID_REFRESH_TOKEN` | Redirect to login |

## 🎨 Styling

### Tailwind CSS + shadcn/ui

**Theme:**
- Custom CSS variables for colors
- Dark mode ready (not implemented)
- Consistent spacing and sizing
- Responsive design

**Key Utilities:**
- `line-clamp-2` - Truncate text to 2 lines
- `text-ellipsis` - Add `...` to truncated text
- `disabled:opacity-50` - Disabled state styling
- `hover:bg-gray-50` - Interactive hover states

### shadcn/ui Components

All UI components are custom-built (no npm package):

- **Button** - Variants: default, destructive, outline, secondary, ghost
- **Card** - Header, content, footer sections
- **Dialog** - Modal with overlay and animations
- **Input** - Text, date, time inputs with validation states
- **Label** - Form labels
- **Select** - Dropdown selector

## 🔧 Scripts

```bash
# Development
npm run dev        # Start dev server (http://localhost:3000)

# Production
npm run build      # Build for production (output: dist/)
npm run preview    # Preview production build

# Linting
npm run lint       # Run ESLint
```

## 🌍 Environment Variables (Optional)

Frontend uses hardcoded API URL: `http://localhost:5000/api`

For production, create `.env`:

```env
VITE_API_BASE_URL=https://your-backend.com/api
```

Then update `src/lib/api.ts`:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
```

## 🏗️ Build & Deploy

### Build

```bash
npm run build
```

Output folder: `dist/`

Contains:
- `index.html`
- `assets/index-[hash].js` (~295 KB)
- `assets/index-[hash].css` (~13 KB)

### Deployment Options

#### 1. Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Or connect GitHub repo and auto-deploy.

#### 2. Netlify

Drag & drop `dist/` folder to Netlify.

Or:
```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### 3. AWS S3 + CloudFront

```bash
aws s3 sync dist/ s3://your-bucket-name
```

#### 4. GitHub Pages

```bash
npm install -g gh-pages
gh-pages -d dist
```

### Production Environment Variables

In deployment platform, set:

```
VITE_API_BASE_URL=https://your-backend-url.com/api
```

**IMPORTANT:** Update backend `FRONTEND_URL` to match production URL!

## 🚨 Troubleshooting

### Problem: "Network Error" / Cannot reach backend

**Solution:**
1. Check that backend is running on port 5000:
   ```bash
   curl http://localhost:5000/health
   ```
2. Check CORS settings in backend
3. Check that browser doesn't block cookies (3rd party cookies)

### Problem: "Unauthorized: No access token provided"

**Cause:** Cookies are not being sent or backend not receiving cookies

**Solution:**
1. Check that backend CORS has `credentials: true`
2. Check that frontend uses `credentials: 'include'` (already implemented)
3. Backend and frontend must be on same domain or CORS properly configured
4. Check browser Developer Tools → Application → Cookies

### Problem: Infinite redirect loop (/ ↔ /dashboard)

**Cause:** AuthContext cannot fetch user

**Solution:**
1. Check that backend is running
2. Check browser console for errors
3. Clear cookies and try login again

### Problem: Events don't update after creating

**Solution:**
Event creation automatically reloads events. If not working:
1. Click Refresh button
2. Check Network tab for API errors
3. Check that backend sync works (`GET /events` auto-syncs)

### Problem: Time picker shows AM/PM instead of 24h

**Solution:**
1. Hard refresh browser (`Ctrl + Shift + R`)
2. Clear browser cache
3. Check `index.html` has `lang="hr"`
4. Input has `lang="hr-HR"` attribute

## 📊 Performance

### Build Size
- JavaScript: ~295 KB (93 KB gzipped)
- CSS: ~13 KB (3.3 KB gzipped)
- Total: ~308 KB (~96 KB gzipped)

### Optimization Tips
1. **Code splitting** - React.lazy() for routes (already optimized with Vite)
2. **Image optimization** - Use WebP format
3. **CDN** - Host static assets on CDN
4. **Caching** - Configure caching headers

## 🧪 Testing

### Manual Testing Checklist

- [ ] Login with Google OAuth
- [ ] Auto-redirect if already logged in
- [ ] View events (1, 7, 30 days)
- [ ] Events grouped by days/weeks
- [ ] Create new event
  - [ ] Validation: all required fields
  - [ ] Validation: end time > start time
  - [ ] 24-hour time format
- [ ] Refresh events
- [ ] Auto-sync with Google Calendar
- [ ] Logout
- [ ] Auto-redirect to login when session expires
- [ ] Token auto-refresh

## 🎯 Browser Support

- Chrome/Edge (latest) ✅
- Firefox (latest) ✅
- Safari (latest) ✅
- Mobile browsers ✅

**Note:** Requires JavaScript enabled and cookies allowed.

## 📱 Responsive Design

- Desktop (1920px+) ✅
- Laptop (1024px - 1919px) ✅
- Tablet (768px - 1023px) ✅
- Mobile (320px - 767px) ✅

Tailwind breakpoints used:
- `sm:` - 640px+
- `md:` - 768px+
- `lg:` - 1024px+
- `xl:` - 1280px+

## 🔒 Security

1. **HttpOnly Cookies** - XSS protection (tokens not accessible via JS)
2. **CORS** - Backend restricts origins
3. **No sensitive data in localStorage** - All auth in cookies
4. **Input sanitization** - React auto-escapes
5. **HTTPS in production** - Secure cookies flag

## 📚 Additional Documentation

- **Backend README** - Backend setup and API docs
- **Root README** - Complete project documentation

## 🆘 Support

For problems:
1. Check browser console
2. Check Network tab (failed requests)
3. Check that backend is running
4. Clear cookies and try again

## 📄 License

MIT

---

**Built with React, TypeScript, Vite and shadcn/ui** 🚀
