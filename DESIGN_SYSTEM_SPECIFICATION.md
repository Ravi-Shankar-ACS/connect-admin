# Connect Admin - Complete Design System Specification
## IoT Device Management Platform - Pin-to-Pin Replication Guide

**Version:** 1.0  
**Last Updated:** December 15, 2025  
**Framework:** Next.js 16 + React 19 + Tailwind CSS v4

---

## Table of Contents
1. [Overview & Philosophy](#overview--philosophy)
2. [Layout Architecture](#layout-architecture)
3. [Color System](#color-system)
4. [Typography](#typography)
5. [Component Specifications](#component-specifications)
6. [Page Specifications](#page-specifications)
7. [Interaction Patterns](#interaction-patterns)
8. [Responsive Behavior](#responsive-behavior)

---

## Overview & Philosophy

### Design Principles
- **Enterprise Grade**: Professional B2B SaaS aesthetic for technical users managing IoT infrastructure
- **Clean & Minimal**: White base with subtle green accents (5-10% visual enhancement)
- **Functional First**: Every element serves a purpose; no decorative bloat
- **Accessible**: WCAG 2.1 AA compliant, proper contrast ratios, keyboard navigable

### Brand Identity
- **Name**: Connect Admin
- **Tagline**: IoT Device Management Platform
- **Primary Icon**: Shield (represents security and protection)
- **Color Philosophy**: White base + light green gradients for trust and growth

---

## Layout Architecture

### Grid System
```
┌─────────────────────────────────────────┐
│  Sidebar (16px collapsed / 256px full)   │  Header (64px height, fixed)
│  ┌──────────────────────────────────────┤
│  │                                       │
│  │         Main Content Area             │
│  │         (padding: 24px)               │
│  │                                       │
│  │                                       │
└──┴──────────────────────────────────────┘
```

### Layout Measurements
- **Sidebar Width**: 
  - Collapsed: `64px` (`w-16`)
  - Expanded: `256px` (`w-64`)
  - Transition: `300ms ease-in-out`
  - Trigger: Mouse hover (no click needed)

- **Header Height**: `64px` (`h-16`)
  - Position: `sticky top-0 z-30`
  - Backdrop: `backdrop-blur` with `bg-background/95` opacity

- **Content Padding**: `24px` (`p-6`)
  - Applied to all page containers
  - Responsive: Reduces to `16px` (`p-4`) on mobile

- **Gap Spacing**:
  - Between major sections: `24px` (`gap-6`)
  - Between related items: `16px` (`gap-4`)
  - Between small elements: `8px` (`gap-2`)

### Z-Index Hierarchy
```
z-50: Modals, Dialogs
z-40: Sidebar
z-30: Header
z-20: Dropdowns, Tooltips
z-10: Overlays
z-0:  Base content
```

---

## Color System

### OKLCH Color Definitions
All colors use OKLCH color space for perceptual uniformity.

#### Light Theme (Primary)
```css
--background: oklch(1 0 0);              /* Pure white #FFFFFF */
--foreground: oklch(0.2 0 0);            /* Near black #1A1A1A */
--card: oklch(1 0 0);                    /* White cards */
--card-foreground: oklch(0.2 0 0);       /* Dark text on cards */

--primary: oklch(0.55 0.15 150);         /* Light green #22C55E */
--primary-foreground: oklch(1 0 0);      /* White text on primary */

--secondary: oklch(0.98 0.005 150);      /* Very light green tint */
--secondary-foreground: oklch(0.25 0 0); /* Dark gray */

--muted: oklch(0.97 0.005 150);          /* Subtle green background */
--muted-foreground: oklch(0.5 0 0);      /* Medium gray text */

--accent: oklch(0.96 0.01 150);          /* Light accent */
--accent-foreground: oklch(0.25 0 0);    /* Dark text */

--border: oklch(0.93 0.005 150);         /* Light green borders */
--input: oklch(0.93 0.005 150);          /* Input borders */
--ring: oklch(0.55 0.15 150);            /* Focus ring (primary) */

--destructive: oklch(0.577 0.245 27.325); /* Red for destructive actions */
--destructive-foreground: oklch(0.99 0 0); /* White text */
```

#### Gradient Definitions
```css
/* Primary Action Gradient */
from-green-500 to-emerald-600
/* Hover: */ from-green-600 to-emerald-700

/* Login Page Branding */
from-green-600 via-emerald-600 to-teal-700

/* Active Navigation Item */
from-green-50 to-emerald-50 (background)
border-green-200 (1px border)
text-green-700 (text color)

/* Status Badges */
Active: from-green-500 to-emerald-500
Inactive: from-pink-500 to-rose-500
Warning: from-yellow-500 to-orange-500
Error: from-red-500 to-rose-500
```

### Color Usage Rules
1. **Never use pure black or harsh colors** - Always use design tokens
2. **Status colors must have gradient** - `bg-gradient-to-r from-X to-Y`
3. **Buttons use gradient + shadow** - `shadow-lg shadow-green-500/30`
4. **Backgrounds are always white** - Use `bg-background` token
5. **Borders are subtle** - Use `border-border` token (light green tint)

---

## Typography

### Font Stack
```css
--font-sans: "Inter", "system-ui", "-apple-system", "sans-serif";
--font-mono: "Geist Mono", "monospace";
```

### Font Scale
```
Display/Hero:     text-4xl (36px) font-bold
Page Title (H1):  text-3xl (30px) font-bold
Section (H2):     text-2xl (24px) font-bold
Card Title (H3):  text-lg (18px) font-semibold
Body Large:       text-base (16px) font-normal
Body Regular:     text-sm (14px) font-normal
Body Small:       text-xs (12px) font-normal
```

### Font Weights
- **Bold**: `font-bold` (700) - Page titles, data values
- **Semibold**: `font-semibold` (600) - Section headers, labels
- **Medium**: `font-medium` (500) - Navigation items, buttons
- **Normal**: `font-normal` (400) - Body text, descriptions

### Line Heights
- **Headings**: `leading-tight` (1.25)
- **Body Text**: `leading-relaxed` (1.625)
- **UI Elements**: `leading-6` (24px)

### Text Colors by Context
```
Primary Text:      text-foreground
Secondary Text:    text-muted-foreground
Link Text:         text-primary (green)
Destructive:       text-destructive
On Colored BG:     text-white
```

---

## Component Specifications

### 1. Sidebar Navigation

#### Collapsed State (64px width)
```
- Logo: 32x32px shield icon, centered, green gradient background
- Nav Icons: 16x16px, centered in 40x40px touch target
- No text labels visible
- Hover triggers expansion after 200ms delay
```

#### Expanded State (256px width)
```
Header Section (64px height):
- Logo: 32x32px shield icon
- Text: "Connect Admin" (16px, font-semibold)
- Padding: 16px horizontal

Navigation Groups:
- Group Label: 
  - Text: 12px uppercase, tracking-wider, text-muted-foreground
  - Icon: ChevronRight 12x12px (rotates 90° when expanded)
  - Padding: 8px horizontal, 6px vertical
  - Gap: 8px between icon and text

- Navigation Items:
  - Height: 40px (py-2.5)
  - Padding: 12px horizontal
  - Gap: 12px between icon and text
  - Icon: 16x16px
  - Text: 14px font-medium
  - Border Radius: 8px (rounded-lg)
  
  Active State:
  - Background: Linear gradient from-green-50 to-emerald-50
  - Border: 1px solid border-green-200
  - Text: text-green-700
  
  Hover State:
  - Background: bg-sidebar-accent/50 (50% opacity)
  - Text: text-sidebar-foreground

Group Structure:
1. Overview
   - Dashboard
2. Administration
   - Users
   - Roles
   - Permissions
3. Configuration
   - Vendors
   - Parameters
```

#### Implementation Details
```tsx
- Hover trigger: onMouseEnter / onMouseLeave
- Transition: transition-all duration-300
- Position: fixed left-0 top-0 h-screen
- Background: bg-sidebar (white)
- Border: border-r border-sidebar-border
- Overflow: overflow-y-auto for nav section
```

---

### 2. Header Component

#### Layout Structure (64px height)
```
┌─────────────────────────────────────────────────────┐
│  [Search Input - Left]      [Actions - Right]       │
│  flex-1 max-w-xl            Notifications Settings  │
│                             User Menu                │
└─────────────────────────────────────────────────────┘
```

#### Element Specifications
```
Container:
- Height: 64px (h-16)
- Padding: 24px horizontal (px-6)
- Position: sticky top-0 z-30
- Background: bg-background/95 with backdrop-blur
- Border: border-b border-border

Search Input:
- Width: flex-1 with max-w-xl (max 576px)
- Height: 40px (h-10)
- Background: bg-muted/50
- Border: none (border-0)
- Icon: Search 16x16px, left-3 position, text-muted-foreground
- Placeholder: "Search..."
- Padding: pl-9 (36px left for icon)

Action Buttons (Right Side):
- Layout: flex items-center gap-2
- Button Size: 40x40px (size-icon)
- Variant: ghost
- Icons: 20x20px (h-5 w-5)
- Hover: bg-accent

Notification Badge:
- Size: 8x8px (h-2 w-2)
- Color: bg-red-500
- Position: absolute top-1.5 right-1.5
- Shape: rounded-full

User Dropdown:
- Trigger: User icon in rounded-full button
- Width: 224px (w-56)
- Align: end (right-aligned)
- Sections:
  1. User Info (name + email)
  2. Separator
  3. Profile, Account Settings
  4. Separator
  5. Log out (text-destructive)
```

---

### 3. Data Tables

#### Table Container
```
Border: border border-border
Radius: rounded-lg
Background: bg-card
Overflow: overflow-hidden (for rounded corners)
Inner Scroll: overflow-x-auto for horizontal scroll
```

#### Table Structure
```html
<Table>
  <TableHeader> - Sticky header with bg-muted
  <TableBody>   - Striped rows optional
    <TableRow>  - hover:bg-muted/50 transition
      <TableCell>
```

#### Column Specifications

**First Column (Checkbox)**:
- Width: 50px (w-[50px])
- Content: Checkbox component
- Header: Select all checkbox
- Alignment: Center

**Standard Columns**:
- Min Width: Set per column type (see below)
- Padding: px-4 py-3 (16px horizontal, 12px vertical)
- Text: Varies by content (see below)

**Last Column (Actions)**:
- Width: 50px (w-[50px])
- Content: MoreHorizontal icon in ghost button
- Button: 32x32px (h-8 w-8)
- Icon: 16x16px (h-4 w-4)

#### Column Width Guidelines
```
Checkbox:        w-[50px]
Username:        min-w-[120px]
Full Name:       min-w-[150px]
Email:           min-w-[200px]
Role/Type:       min-w-[150px]
Status Badge:    min-w-[100px]
Date/Time:       min-w-[140px]
Short Date:      min-w-[100px]
Actions:         w-[50px]
```

#### Table Cell Styling
```
Font Weight:
- Primary data (names, titles):  font-medium
- Secondary data (email, dates): font-normal
- Values/counts:                  font-bold

Text Colors:
- Primary:    text-foreground
- Secondary:  text-muted-foreground
- Links:      text-primary hover:underline

Text Size:
- Default:    text-sm (14px)
- Small:      text-xs (12px)
```

#### Status Badges in Tables
```tsx
<Badge
  variant="default"
  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
>
  Active
</Badge>

<Badge
  variant="secondary"
  className="bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
>
  Inactive
</Badge>
```

#### Row Selection
```
State Management:
- useState<string[]> for selected row IDs
- toggleSelectAll() - Select/deselect all rows
- toggleSelectUser(id) - Toggle individual row

Visual Feedback:
- Checkbox in first column
- Optional: subtle bg-accent on selected rows
- Bulk action buttons appear when selection > 0
```

#### Table Actions
```
Search Bar:
- Position: Above table
- Width: max-w-md (448px)
- Icon: Search 16x16px, left position
- Placeholder: "Search by [field]..."

Filter Button:
- Text: "Filters"
- Icon: Filter 16x16px
- Variant: outline
- Position: Next to search

Add Button:
- Text: "Add [Entity]"
- Icon: Plus 16x16px
- Style: Gradient bg from-green-500 to-emerald-600
- Position: Top right of page header

Bulk Actions (conditional render):
- Show only when rows selected
- Example: "Deactivate (3)" button
- Variant: destructive
- Icon: Trash2 16x16px
```

---

### 4. Form Inputs

#### Input Field
```
Height: 44px (h-11)
Border: 1px solid border (gray-300)
Border Radius: 8px (rounded-lg)
Background: bg-background (white)
Padding: 12px horizontal
Font: text-sm (14px)

Focus State:
- Border: border-green-500
- Ring: ring-2 ring-green-500
- Outline: none

Disabled State:
- Background: bg-muted
- Cursor: not-allowed
- Opacity: 60%
```

#### Label
```
Font: text-sm (14px) font-medium
Color: text-gray-700
Margin: mb-2 (8px below label)
```

#### Input with Icon
```
Icon Position: absolute left-3 top-1/2 -translate-y-1/2
Icon Size: 16x16px (h-4 w-4)
Icon Color: text-muted-foreground
Input Padding: pl-9 (36px to accommodate icon)
```

---

### 5. Buttons

#### Primary Button
```css
Height: 40px (h-10) or 44px (h-11) for forms
Padding: 16px horizontal (px-4)
Font: text-sm (14px) font-semibold
Radius: 8px (rounded-lg)
Background: bg-gradient-to-r from-green-600 to-emerald-600
Color: text-white
Shadow: shadow-lg shadow-green-500/30

Hover:
  from-green-700 to-emerald-700

With Icon:
  Gap: 8px (gap-2)
  Icon Size: 16x16px (h-4 w-4)
```

#### Secondary Button (Outline)
```css
Height: 40px
Padding: 16px horizontal
Background: transparent (bg-transparent)
Border: 1px solid border
Color: text-foreground

Hover:
  Background: bg-accent
```

#### Ghost Button
```css
Height: 40px
Padding: 16px horizontal
Background: transparent
Border: none

Hover:
  Background: bg-accent
```

#### Icon Button
```css
Size: 40x40px (size-icon)
Padding: 0 (icon centered)
Icon: 20x20px (h-5 w-5)
Variant: ghost
Shape: rounded-lg or rounded-full (for user avatar)
```

#### Destructive Button
```css
Background: bg-destructive
Color: text-destructive-foreground
Hover: opacity-90
```

---

### 6. Cards

#### Standard Card
```css
Background: bg-card (white)
Border: 1px solid border
Radius: 12px (rounded-lg)
Padding: 24px (p-6)
Shadow: Optional, use shadow-sm for subtle elevation
```

#### Stat Card (Dashboard)
```
Structure:
┌─────────────────────────────┐
│  [Label]          [Icon]     │
│  [Value]                     │
│  [Change Info]               │
└─────────────────────────────┘

Label:
  - text-sm text-muted-foreground
  - mb-1 (4px margin bottom)

Value:
  - text-3xl font-bold text-foreground
  - mb-2 (8px margin bottom)

Change Info:
  - text-sm text-green-600 font-medium
  - Example: "+12.5% from last month"

Icon Container:
  - Size: 48x48px (p-3)
  - Shape: rounded-lg
  - Background: Gradient (varies by stat)
  - Icon: 24x24px (h-6 w-6) text-white
  - Position: Top right
```

#### Activity Card
```
Header:
  - Icon + Title (text-lg font-semibold)
  - Gap: 8px (gap-2)
  - Margin bottom: 16px (mb-4)

Activity Item:
  - Avatar: 40x40px rounded-full bg-muted
  - Text: Primary (font-medium) + secondary (muted)
  - Time: text-xs text-muted-foreground
  - Border bottom: last:border-0
  - Padding: 12px vertical (py-3)
```

---

### 7. Badges

#### Status Badge
```tsx
// Active
<Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0">
  Active
</Badge>

// Inactive
<Badge className="bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0">
  Inactive
</Badge>

// Pending
<Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
  Pending
</Badge>

// Error
<Badge className="bg-gradient-to-r from-red-500 to-rose-500 text-white border-0">
  Error
</Badge>
```

#### Secondary Badge (Role Tags)
```tsx
<Badge variant="secondary" className="text-xs">
  Role Name
</Badge>

Style:
- Background: bg-secondary
- Color: text-secondary-foreground
- Size: text-xs (12px)
- Padding: px-2 py-1
- Radius: rounded-md
```

---

## Page Specifications

### Login Page

#### Layout
```
Desktop: Split screen (50/50)
Mobile: Stacked (branding hidden, login only)

Left Side (Branding):
- Width: 50% (hidden on mobile)
- Background: Gradient from-green-600 via-emerald-600 to-teal-700
- Padding: 48px (p-12)
- Layout: flex flex-col justify-between
```

#### Left Side Elements
```
Logo Section:
- Shield icon: 48x48px in rounded-lg container
- Container: bg-white/20 backdrop-blur-sm
- Title: text-2xl font-bold "Connect Admin"
- Subtitle: text-sm text-green-100 "IoT Device Management Platform"
- Margin bottom: 64px (mb-16)

Hero Content:
- Headline: text-3xl font-bold mb-4
- Description: text-lg text-green-100 leading-relaxed
- Max width: 448px (max-w-md)

Feature List:
- Gap: 24px (space-y-6)
- Icon container: 40x40px bg-white/10 backdrop-blur-sm rounded-lg
- Icon: 20x20px (h-5 w-5)
- Title: font-semibold mb-1
- Description: text-sm text-green-100

Footer:
- Border top: border-white/20
- Padding top: 32px (pt-8)
- Text: text-sm text-green-100
```

#### Right Side (Login Form)
```
Container:
- Width: 50% (100% on mobile)
- Background: bg-gray-50
- Padding: 32px (p-8)
- Alignment: Center vertically and horizontally

Form Card:
- Max width: 448px (max-w-md)
- Background: bg-white
- Radius: 12px (rounded-lg)
- Shadow: shadow-xl
- Border: 1px solid gray-200
- Padding: 32px (p-8)

Form Header:
- Title: text-2xl font-bold text-gray-900
- Subtitle: text-sm text-gray-600
- Margin bottom: 32px (mb-8)

Input Fields:
- Height: 44px (h-11)
- Border: border-gray-300
- Focus: border-green-500 ring-green-500
- Gap between fields: 24px (space-y-6)

Forgot Password Link:
- Position: Right side of password label
- Font: text-sm font-medium
- Color: text-green-600 hover:text-green-700

Remember Me Checkbox:
- Height: 16px (h-4 w-4)
- Color: text-green-600
- Focus ring: ring-green-500
- Label: text-sm text-gray-600

Submit Button:
- Height: 44px (h-11)
- Width: Full (w-full)
- Gradient: from-green-600 to-emerald-600
- Shadow: shadow-lg shadow-green-500/30
- Icon: Lock 16x16px
- Text: "Sign In Securely" font-semibold

Security Footer:
- Border top: border-gray-200
- Padding top: 24px (pt-6)
- Margin top: 32px (mt-8)
- Icon: Shield 16x16px
- Text: text-xs text-gray-500
- Content: SSL encryption and compliance info
```

---

### Dashboard Page

#### Page Header
```
Title: "Dashboard" (text-3xl font-bold)
Subtitle: "Monitor your IoT..." (text-muted-foreground mt-1)
Margin bottom: 24px (mb-6)
```

#### Stats Grid
```
Layout: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4
Gap: 16px (gap-4)

Each Stat Card:
- Background: bg-card
- Border: 1px solid border
- Padding: 24px (p-6)
- Radius: 12px (rounded-lg)

Stat Order:
1. Active Users - Blue gradient (from-blue-500 to-cyan-500)
2. Configured Roles - Purple gradient (from-purple-500 to-pink-500)
3. Connected Vendors - Green gradient (from-green-500 to-emerald-500)
4. Global Parameters - Orange gradient (from-orange-500 to-red-500)
```

#### Recent Activity Card
```
Full width: col-span-full
Margin top: 24px (mt-6)

Activity Item Structure:
- Avatar: 40x40px rounded-full
  - Initials: text-sm font-medium
  - Background: bg-muted
- Content: flex-1
  - User name: font-medium
  - Action: regular
  - Target: font-medium text-primary
  - Time: text-xs text-muted-foreground mt-0.5
- Gap: 16px (gap-4)
```

---

### Data Management Pages (Users, Roles, etc.)

#### Page Structure
```
1. Page Header (flex justify-between)
   - Title + Subtitle (left)
   - Add Button (right)

2. Filter Bar (flex gap-4)
   - Search Input (flex-1 max-w-md)
   - Filter Button
   - Bulk Action Buttons (conditional)

3. Data Table
   - Table container with scroll
   - Checkbox column first
   - Actions column last

4. Pagination (flex justify-between)
   - Record count + selection info (left)
   - Previous/Next buttons (right)
```

#### Responsive Behavior
```
Desktop (lg+):
- Full table visible
- All columns shown
- Sidebar expanded on hover

Tablet (md):
- Horizontal scroll for table
- Sidebar collapsed
- Stats grid: 2 columns

Mobile (sm):
- Horizontal scroll required
- Sidebar icons only
- Stats grid: 1 column
- Login page: form only (branding hidden)
```

---

## Interaction Patterns

### Hover States
```
Navigation Items:
- Background: bg-sidebar-accent/50
- Text: text-sidebar-foreground
- Transition: 150ms ease

Buttons:
- Primary: Darker gradient
- Ghost: bg-accent
- Icon: bg-accent
- Transition: 150ms ease

Table Rows:
- Background: bg-muted/50
- Transition: 100ms ease

Links:
- Color: Slightly darker
- Underline: Optional
- Transition: 100ms ease
```

### Active States
```
Navigation:
- Background: Linear gradient from-green-50 to-emerald-50
- Border: 1px solid border-green-200
- Text: text-green-700
- Icon: Same color as text

Tabs:
- Border bottom: 2px solid primary
- Text: text-primary font-semibold

Checkboxes:
- Background: bg-primary
- Checkmark: white
```

### Focus States
```
All Interactive Elements:
- Ring: ring-2 ring-ring (green)
- Ring offset: ring-offset-2
- Outline: none (replaced by ring)

Keyboard Navigation:
- Visible focus ring on Tab key
- Skip links for accessibility
- Proper tab order
```

### Loading States
```
Buttons:
- Opacity: 50%
- Cursor: not-allowed
- Icon: Spinning loader

Tables:
- Skeleton rows
- Shimmer animation
- Height preserved

Page:
- Loading.tsx files per route
- Spinner + text
```

### Error States
```
Input Fields:
- Border: border-destructive
- Text: text-destructive (below field)
- Icon: AlertCircle 16x16px

Toasts:
- Variant: destructive
- Duration: 5000ms
- Position: top-right

Inline Messages:
- Color: text-destructive
- Background: bg-destructive/10
- Border: border-destructive/20
- Padding: 12px
- Radius: 8px
```

---

## Responsive Behavior

### Breakpoints (Tailwind Default)
```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

### Layout Adjustments

#### Mobile (< 640px)
```
- Sidebar: Hidden (implement mobile menu if needed)
- Header: Reduced padding (px-4)
- Content: Reduced padding (p-4)
- Tables: Horizontal scroll required
- Stats grid: 1 column
- Font sizes: Slightly reduced (optional)
- Login: Form only, branding hidden
```

#### Tablet (640px - 1024px)
```
- Sidebar: Collapsed by default
- Stats grid: 2 columns (md:grid-cols-2)
- Tables: Horizontal scroll for wide tables
- Header: Full functionality
- Login: Split screen maintained
```

#### Desktop (> 1024px)
```
- Full layout
- Sidebar: Expands on hover
- Stats grid: 4 columns (lg:grid-cols-4)
- Tables: Full width, no scroll (if columns fit)
- All features visible
```

---

## Animation & Transitions

### Duration Scale
```
Instant:  0ms    - Not recommended
Fast:     100ms  - Hover feedback, ripples
Normal:   150ms  - Button states, color changes
Medium:   200ms  - Dropdowns, tooltips
Slow:     300ms  - Sidebar expansion, modals
Slower:   500ms  - Page transitions
```

### Easing Functions
```
ease-in-out: Default for most transitions
ease-out:    For appearing elements
ease-in:     For disappearing elements
linear:      For loaders, spinners
```

### Specific Transitions
```
Sidebar Expansion:
- Property: width
- Duration: 300ms
- Easing: ease-in-out

Dropdown Menus:
- Property: opacity, scale
- Duration: 200ms
- Easing: ease-out

Button Hover:
- Property: background-color
- Duration: 150ms
- Easing: ease-in-out

Table Row Hover:
- Property: background-color
- Duration: 100ms
- Easing: ease
```

---

## Accessibility Requirements

### Keyboard Navigation
```
- All interactive elements must be keyboard accessible
- Tab order must be logical (top to bottom, left to right)
- Focus indicators must be visible (ring-2 ring-ring)
- Escape key closes modals and dropdowns
- Enter/Space activates buttons
- Arrow keys navigate lists and menus
```

### Screen Readers
```
- Semantic HTML elements (nav, main, header, footer)
- ARIA labels for icon-only buttons
- ARIA live regions for dynamic content
- Alt text for all images (or aria-hidden for decorative)
- Label associations for form inputs
- Skip links for main navigation
```

### Color Contrast
```
Minimum Ratios (WCAG AA):
- Normal text: 4.5:1
- Large text (18px+): 3:1
- UI components: 3:1

Verified Combinations:
- text-foreground on bg-background: ✓ Pass
- text-primary on bg-card: ✓ Pass
- text-white on bg-primary: ✓ Pass
- text-white on gradients: ✓ Pass (all)
```

### Focus Management
```
- Focus trap in modals
- Focus return after modal close
- Focus visible on all interactive elements
- No focus on disabled elements
- Proper focus order in forms
```

---

## Implementation Checklist

### Project Setup
- [ ] Install Next.js 16 with App Router
- [ ] Install Tailwind CSS v4
- [ ] Install shadcn/ui components
- [ ] Configure Inter font family
- [ ] Set up OKLCH color tokens in globals.css

### Layout Components
- [ ] Create AppSidebar with hover expansion
- [ ] Create AppHeader with search and actions
- [ ] Set up authentication context (AuthProvider)
- [ ] Configure root layout with sidebar + header

### Page Components
- [ ] Build Login page with split-screen layout
- [ ] Build Dashboard with stats and activity
- [ ] Build Users table page
- [ ] Build Roles table page
- [ ] Build Permissions table page
- [ ] Build Vendors table page
- [ ] Build Parameters table page

### Reusable Components
- [ ] Data table with checkbox selection
- [ ] Status badges with gradients
- [ ] Stat cards with icons
- [ ] Activity feed items
- [ ] Form inputs with icons
- [ ] Action dropdowns

### Interactive Features
- [ ] Sidebar hover expand/collapse
- [ ] Row selection in tables
- [ ] Bulk actions visibility
- [ ] Search functionality
- [ ] Filter dropdowns
- [ ] User menu dropdown
- [ ] Login/logout flow

### Polish
- [ ] Add loading states (loading.tsx files)
- [ ] Add error handling
- [ ] Verify color contrast ratios
- [ ] Test keyboard navigation
- [ ] Test screen reader compatibility
- [ ] Responsive testing (mobile, tablet, desktop)
- [ ] Browser compatibility testing

---

## Code Examples

### App Layout Structure
```tsx
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <AppTemplate>{children}</AppTemplate>
        </AuthProvider>
      </body>
    </html>
  )
}

// app/template.tsx
"use client"
export default function AppTemplate({ children }) {
  const { isAuthenticated } = useAuth()
  
  if (!isAuthenticated) {
    return children // Login page, no sidebar/header
  }
  
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex-1 flex flex-col ml-16">
        <AppHeader />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
```

### Page Template
```tsx
// app/users/page.tsx
export default function UsersPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage user accounts and authentication
          </p>
        </div>
        <Button className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600">
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" />
          <Input placeholder="Search..." className="pl-9" />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            {/* Table content */}
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex justify-between">
        <div className="text-sm text-muted-foreground">
          Showing X of Y users
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Previous</Button>
          <Button variant="outline" size="sm">Next</Button>
        </div>
      </div>
    </div>
  )
}
```

### Sidebar Navigation Item
```tsx
<Link
  href={item.href}
  className={cn(
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
    isActive
      ? "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200"
      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
    !isExpanded && "justify-center"
  )}
>
  <Icon className="h-4 w-4 shrink-0" />
  {isExpanded && <span className="flex-1">{item.title}</span>}
</Link>
```

---

## File Structure
```
app/
├── layout.tsx              # Root layout with AuthProvider
├── template.tsx            # Conditional layout (sidebar/header)
├── page.tsx                # Dashboard
├── login/
│   └── page.tsx            # Login page
├── users/
│   ├── page.tsx            # Users table
│   └── loading.tsx         # Loading state
├── roles/
│   ├── page.tsx
│   └── loading.tsx
├── permissions/
│   ├── page.tsx
│   └── loading.tsx
├── vendors/
│   ├── page.tsx
│   └── loading.tsx
├── parameters/
│   ├── page.tsx
│   └── loading.tsx
└── globals.css             # Tailwind + color tokens

components/
├── app-sidebar.tsx         # Collapsible navigation
├── app-header.tsx          # Search + actions
├── auth-provider.tsx       # Auth context
└── ui/                     # shadcn/ui components
    ├── button.tsx
    ├── input.tsx
    ├── table.tsx
    ├── badge.tsx
    ├── card.tsx
    ├── checkbox.tsx
    └── dropdown-menu.tsx
```

---

## Final Notes

### Do's
✓ Use design tokens for all colors
✓ Maintain consistent spacing scale (4, 8, 12, 16, 24, 32, 48, 64px)
✓ Use gradient backgrounds for primary actions
✓ Keep borders subtle (light green tint)
✓ Use Inter font for all text
✓ Make all interactions smooth (150-300ms)
✓ Provide visual feedback on hover/active/focus
✓ Use semantic HTML and ARIA attributes
✓ Test with keyboard only
✓ Verify color contrast ratios

### Don'ts
✗ Don't use pure black or harsh colors
✗ Don't use emojis as icons
✗ Don't create decorative elements without purpose
✗ Don't use more than 5 colors total
✗ Don't skip focus indicators
✗ Don't forget loading/error states
✗ Don't hard-code pixel values (use Tailwind)
✗ Don't make clickable areas smaller than 40x40px
✗ Don't use low contrast text
✗ Don't ignore mobile/tablet layouts

---

**End of Design System Specification**

This document provides pin-to-pin exact specifications for replicating the Connect Admin IoT Device Management Platform. Follow all measurements, colors, and patterns precisely for consistent results.

For questions or clarifications, refer to the implemented codebase at the file paths specified above.
