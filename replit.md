# Nova Salud Pharmacy Management System

## Overview

Nova Salud is a comprehensive pharmacy management system designed for inventory control, point-of-sale operations, and sales reporting. The application provides real-time stock tracking, automated low-stock alerts, expiration date monitoring, and integrated sales processing for pharmacy operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript using Vite as the build tool

**Routing:** Wouter for lightweight client-side routing

**State Management:** TanStack Query (React Query) for server state management with aggressive caching strategies (staleTime: Infinity) to minimize unnecessary refetches

**UI Component Library:** Radix UI primitives with shadcn/ui components following the "new-york" style variant

**Styling System:** Tailwind CSS with custom design tokens defined in CSS variables, supporting both light and dark themes. The design follows Material Design principles optimized for data-heavy pharmaceutical applications.

**Design Philosophy:** Clarity-first approach with professional aesthetic appropriate for healthcare context. Uses Roboto for primary text and Roboto Mono for numerical data and product codes. Layout utilizes a fixed sidebar navigation pattern with dashboard-first approach (no hero sections).

**Form Handling:** React Hook Form with Zod schema validation, integrated with the database schema validators from Drizzle

### Backend Architecture

**Runtime:** Node.js with Express.js server

**API Pattern:** RESTful API endpoints under `/api/*` namespace

**Request Logging:** Custom middleware tracks API request duration and response payloads (truncated to 80 characters for log readability)

**Development Environment:** Vite middleware mode for HMR during development, static file serving in production

### Data Storage

**Database:** PostgreSQL accessed via Neon serverless driver (`@neondatabase/serverless`)

**ORM:** Drizzle ORM with schema-first approach and Zod integration for type-safe validation

**Schema Design:**
- **Categories:** Product categorization with name and description
- **Products:** Core inventory items with fields for name, category reference, price (decimal), stock levels, minimum stock threshold, presentation format, expiration dates, and unique product codes
- **Sales:** Transaction records with total amount and timestamp
- **Sale Items:** Line items linking sales to products with quantity and unit price

**Storage Layer:** Abstract `IStorage` interface defining all data operations, enabling potential future database migrations without changing business logic

**Key Operations:**
- CRUD operations for categories and products
- Transactional sale creation with automatic stock updates
- Alert queries for low stock (products below minStock threshold) and upcoming expirations
- Reporting aggregations for top-selling products, sales summaries, and inventory valuation

### External Dependencies

**Database Service:** 
- Neon Serverless PostgreSQL (connected via `DATABASE_URL` environment variable)
- Connection string must be provided or application throws on startup
- Drizzle migrations stored in `./migrations` directory

**UI Component Libraries:**
- Radix UI primitives for accessible, unstyled components (accordion, alert-dialog, avatar, checkbox, dialog, dropdown-menu, popover, select, tabs, toast, tooltip, etc.)
- Embla Carousel for carousel functionality
- Lucide React for icon system

**Fonts:**
- Google Fonts: Roboto (weights 300, 400, 500, 700) and Roboto Mono (weights 400, 500, 700)
- Loaded via preconnected CDN for performance

**Session Management:**
- `connect-pg-simple` for PostgreSQL-backed session storage

**Date Handling:**
- `date-fns` library for date manipulation and formatting

**Validation:**
- Zod for runtime schema validation
- `drizzle-zod` for automatic schema generation from Drizzle tables

**Development Tools:**
- Replit-specific plugins for error overlay, cartographer, and dev banner (only in development mode)
- TSX for TypeScript execution in development
- esbuild for production server bundling

**Build Configuration:**
- TypeScript strict mode enabled with ESNext module system
- Path aliases: `@/*` maps to `./client/src/*`, `@shared/*` to `./shared/*`, `@assets/*` to attached assets
- Separate build outputs: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.js`