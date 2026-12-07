# Phantom Forces Weapon Randomizer

## Overview

The Phantom Forces Weapon Randomizer is a tactical-themed web application that allows users to generate randomized weapon loadouts from the Phantom Forces game. The application features a dark, futuristic interface with glowing effects inspired by modern tactical game UIs. Users can filter weapons by rank, create custom weapons, manage presets, and generate complete loadouts across four weapon categories: Primary, Secondary, Melee, and Grenade.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing

**UI Component System:**
- Radix UI primitives for accessible, unstyled component foundations
- shadcn/ui component library (New York style) for pre-built, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for dynamic theming (dark mode enforced)

**State Management:**
- React Query (TanStack Query) for server state and API caching
- Local component state with React hooks (useState, useEffect)
- LocalStorage for persistence of weapons, presets, rank filters, and history

**Design System:**
- Custom color system with HSL-based sub-category color coding (red, orange, yellow, green, cyan, blue, purple, pink)
- Rajdhani and Inter font families for tactical aesthetic
- Glow effects and text shadows for futuristic feel
- Smooth transitions and animations for weapon selection and loadout generation

### Backend Architecture

**Server Framework:**
- Express.js for HTTP server and API routing
- Node.js runtime with ES modules (type: "module")
- Middleware for JSON parsing and request logging

**Development Setup:**
- Vite middleware integration for HMR in development
- Custom error handling middleware
- Request/response logging with duration tracking
- Static file serving in production

**Data Layer:**
- Currently using in-memory storage (MemStorage class) for user data
- Storage interface abstraction (IStorage) allows for easy migration to database
- Drizzle ORM configured for PostgreSQL with schema definitions
- Database schema includes users table with username/password fields

### Data Storage Solutions

**Current Implementation:**
- In-memory Map-based storage for user management
- LocalStorage for client-side weapon data, presets, rank filters, history, and unlocked weapons
- UUID generation for unique identifiers

**Database Configuration (Ready for Migration):**
- Drizzle ORM with PostgreSQL dialect
- Connection via Neon serverless driver (@neondatabase/serverless)
- Schema location: shared/schema.ts
- Migration output: ./migrations directory
- Zod schema validation integration via drizzle-zod

**Data Models:**
- Weapon: id, name, category, subCategory, rank, isCustom, isSelected
- User: id, username, password (currently minimal implementation)
- Presets: Stored in LocalStorage with selections object
- History: Stored in LocalStorage as timestamped loadout entries

### Authentication & Authorization

**Current State:**
- Basic user schema defined in database schema
- No active authentication implementation
- Storage interface includes user CRUD methods (getUser, getUserByUsername, createUser)
- Password field present but no hashing/validation implemented

**Prepared for Future Implementation:**
- Schema supports username/password authentication
- Storage layer ready for session management
- Express session middleware dependencies installed (connect-pg-simple)

### External Dependencies

**UI Libraries:**
- @radix-ui/* - Comprehensive set of accessible UI primitives (accordion, dialog, dropdown, tabs, etc.)
- embla-carousel-react - Carousel/slider functionality
- cmdk - Command palette component
- lucide-react - Icon library
- class-variance-authority & clsx - Utility for managing component variants and class names
- tailwind-merge - Intelligent Tailwind class merging

**Form & Validation:**
- react-hook-form - Form state management
- @hookform/resolvers - Form validation resolvers
- zod - Schema validation library
- drizzle-zod - Drizzle to Zod schema conversion

**State & Data Fetching:**
- @tanstack/react-query - Server state management and caching
- date-fns - Date manipulation utilities

**Database & ORM:**
- drizzle-orm - TypeScript ORM
- drizzle-kit - Database migrations and introspection
- @neondatabase/serverless - Neon PostgreSQL serverless driver

**Development Tools:**
- @replit/vite-plugin-* - Replit-specific development plugins for error overlay, cartographer, and dev banner
- vite - Build tool and dev server
- esbuild - JavaScript bundler for production builds
- tsx - TypeScript execution for Node.js

**Type Safety:**
- TypeScript with strict mode enabled
- Shared types between client and server via shared/ directory
- Path aliases configured (@/, @shared/, @assets/)