# Design Guidelines: Nova Salud Pharmacy Management System

## Design Approach
**Selected Framework:** Material Design System  
**Rationale:** Optimal for data-heavy, transaction-focused applications requiring clarity, efficiency, and trust. The pharmaceutical context demands professional presentation with strong information hierarchy and accessibility.

## Core Design Principles
1. **Clarity First:** Every interface element serves a functional purpose in inventory/sales workflows
2. **Efficiency:** Minimize clicks for high-frequency tasks (product search, sales processing, stock updates)
3. **Trust:** Professional, clean aesthetic appropriate for healthcare/pharmacy context
4. **Accessibility:** WCAG 2.1 AA compliance throughout - critical for varied user technical literacy

## Typography System
**Font Family:** Google Fonts - Roboto (primary), Roboto Mono (numerical data, product codes)

**Hierarchy:**
- Page Titles: text-3xl font-semibold (Dashboard, Inventario, Ventas)
- Section Headers: text-xl font-medium
- Card Titles: text-lg font-medium  
- Body Text: text-base font-normal
- Data Tables: text-sm font-normal
- Labels/Metadata: text-xs font-medium uppercase tracking-wide
- Numerical Data: Roboto Mono, text-lg for prominence in cards/tables

## Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, space-y-8)

**Grid Structure:**
- Main container: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
- Dashboard cards: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Product tables: Full-width responsive tables with horizontal scroll on mobile
- Forms: max-w-2xl for focused data entry
- Sidebar navigation: w-64 fixed on desktop, slide-out drawer on mobile

**Application Structure:**
- Fixed sidebar navigation (left, 256px width desktop)
- Top bar with search, notifications, user menu
- Main content area with py-8 px-6 spacing
- No hero section - dashboard-first approach showing key metrics immediately

## Component Library

### Navigation
- **Sidebar:** Fixed left navigation with icons + labels, active state with subtle background, grouped menu items (Ventas, Inventario, Reportes, Configuración)
- **Top Bar:** Search input (1/3 width), notification bell icon, user avatar dropdown

### Dashboard Cards
- Elevated cards with subtle shadow (shadow-sm hover:shadow-md transition)
- Icon + metric + label pattern
- Grid layout: 4 cards on desktop (Total Productos, Bajo Stock, Ventas Hoy, Alertas)
- Large numerical display (text-3xl font-bold) with trend indicators

### Data Tables
- Striped rows for readability (alternate row background)
- Fixed header on scroll
- Action column with icon buttons (edit, delete, view)
- Sortable column headers with arrow indicators
- Pagination controls at bottom
- Search/filter bar above table

### Point of Sale (POS) Interface
- Split layout: 60% product search/selection, 40% shopping cart
- Product search with autocomplete dropdown
- Shopping cart items with quantity spinners, individual prices, subtotal
- Large total display at bottom with "Completar Venta" button (prominent, full-width)
- Quick category filters as chips/pills above product search

### Forms
- Single-column layout for clarity
- Labels above inputs (text-sm font-medium)
- Input groups with consistent spacing (space-y-4)
- Required field indicators (asterisk)
- Helper text below inputs when needed
- Primary action button bottom-right, secondary action left
- Date pickers for expiration dates, calendar icon trigger

### Alerts & Notifications
- Toast notifications top-right for success/error messages
- Alert banner for critical stock warnings (above content area)
- Badge indicators on sidebar items for pending alerts

### Modals
- Centered overlay with backdrop blur
- Max-width constraints (max-w-md for confirmations, max-w-4xl for product details)
- Header with title + close button
- Footer with action buttons (right-aligned)

### Buttons
- Primary: Filled style for main actions (Guardar, Vender, Agregar)
- Secondary: Outlined style for cancel/secondary actions
- Icon buttons: Circular for table actions
- Size variants: Small (table actions), medium (default), large (POS completion)
- No custom hover states - rely on Material Design elevation changes

## Icons
**Library:** Material Icons (via CDN)  
**Usage:** Navigation items, dashboard cards, table actions, form field prefixes, status indicators (warning, success, info)

## Data Visualization
- Simple bar charts for sales reports (using Chart.js)
- Donut chart for inventory by category
- Line chart for sales trends over time
- Avoid excessive decoration - data clarity paramount

## Responsive Behavior
- **Mobile (< 768px):** Sidebar collapses to hamburger menu, tables scroll horizontally, cards stack vertically, POS becomes single column with cart as expandable bottom sheet
- **Tablet (768-1024px):** 2-column card grids, condensed sidebar with icon-only
- **Desktop (> 1024px):** Full sidebar, 4-column grids, optimal table widths

## Images
**No hero images** - This is a utility application, not marketing.  

**Functional imagery only:**
- Product placeholder icons for items without photos (pharmacy bottle, pill, first-aid kit)
- Empty state illustrations (empty box for "No products found", graph icon for "No sales data")
- User avatar placeholders in top bar

## Animations
**Minimal, purposeful only:**
- Sidebar expand/collapse: 200ms ease-in-out
- Modal fade-in: 150ms
- Toast notifications: Slide-in from right
- Loading spinners for async operations
- NO scroll animations, parallax, or decorative motion

## Key UX Patterns
- Confirmation dialogs for destructive actions (delete product, void sale)
- Inline editing for quick updates (double-click table cell)
- Keyboard shortcuts for power users (Ctrl+N new product, F2 focus search)
- Autosave indicators for forms
- Optimistic UI updates (instant feedback, rollback on error)
- Breadcrumb navigation for deep hierarchies (Inventario > Categorías > Medicamentos)

This system prioritizes operational efficiency while maintaining professional pharmaceutical standards. Every design decision serves the core workflows of inventory management and point-of-sale operations.