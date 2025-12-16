# Connect Admin - React + TypeScript Conversion Guide

This guide explains the conversion from Next.js to React + TypeScript with proper folder structure.

## Folder Structure

```
connect-admin/
├── public/
│   ├── index.html
│   └── assets/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppSidebar.tsx
│   │   │   └── AppHeader.tsx
│   │   ├── shared/
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ConfirmationDialog.tsx
│   │   │   ├── Toast.tsx
│   │   │   └── Pagination.tsx
│   │   └── ui/
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── card.tsx
│   │       └── ... (all shadcn components)
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── UsersScreen.tsx
│   │   ├── RolesScreen.tsx
│   │   ├── PermissionsScreen.tsx
│   │   ├── VendorsScreen.tsx
│   │   ├── ParametersScreen.tsx
│   │   └── NotFoundScreen.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useMobile.ts
│   │   └── useToast.ts
│   ├── lib/
│   │   └── utils.ts
│   ├── types/
│   │   └── index.ts
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   ├── main.tsx
│   └── router.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Key Differences from Next.js

1. **Routing**: Use `react-router-dom` instead of Next.js file-based routing
2. **No Server Components**: All components are client-side
3. **Build Tool**: Vite instead of Next.js
4. **Navigation**: `useNavigate`, `useLocation` from react-router instead of Next.js router
5. **Folder Structure**: Explicit `screens/` and `components/` separation
```
