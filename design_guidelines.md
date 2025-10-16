# Zabbix AI Troubleshooting System - Design Guidelines

## Design Approach

**Selected Approach:** Design System - Modern Technical Dashboard
**Primary Inspiration:** Linear's clean aesthetics + Grafana's data visualization + GitHub's dark mode implementation
**Rationale:** IT professionals need clarity, efficiency, and data-dense interfaces that reduce cognitive load during critical troubleshooting sessions.

## Core Design Principles

1. **Information Hierarchy**: Critical diagnostics and errors prominently displayed
2. **Progressive Disclosure**: Complex data revealed contextually, not all at once
3. **Visual Feedback**: Clear state indicators for analysis progress and issue severity
4. **Dark-First Design**: Optimized for extended monitoring sessions

---

## Color Palette

### Dark Mode (Primary)
- **Background Base**: 220 15% 8%
- **Surface Elevated**: 220 15% 12%
- **Surface Hover**: 220 15% 16%
- **Border Subtle**: 220 15% 20%
- **Border Default**: 220 10% 28%

### Semantic Colors
- **Critical/Error**: 0 72% 51%
- **Warning**: 38 92% 50%
- **Success**: 142 71% 45%
- **Info**: 217 91% 60%
- **Analyzing (Accent)**: 262 83% 58% (purple for AI activity)

### Text
- **Primary**: 220 10% 92%
- **Secondary**: 220 10% 65%
- **Tertiary**: 220 8% 45%
- **Inverse (on colored backgrounds)**: 0 0% 100%

---

## Typography

**Font Family:** 
- Primary: 'Inter', system-ui, sans-serif (via Google Fonts CDN)
- Monospace: 'JetBrains Mono', 'Courier New', monospace (for code/logs)

**Type Scale:**
- **Hero/Page Titles**: text-3xl font-semibold (30px)
- **Section Headers**: text-xl font-semibold (20px)
- **Card Titles**: text-lg font-medium (18px)
- **Body Text**: text-base (16px)
- **Metadata/Labels**: text-sm text-secondary (14px)
- **Code/Technical**: text-sm font-mono (14px monospace)
- **Captions**: text-xs text-tertiary (12px)

---

## Layout System

**Spacing Primitives:** Consistent use of Tailwind units: 2, 4, 6, 8, 12, 16
- Tight spacing (component internals): p-2, gap-2
- Standard spacing (card padding, gaps): p-4, p-6, gap-4
- Section spacing: p-8, mb-8, gap-8
- Major separations: mb-12, mb-16

**Grid Structure:**
- Main container: max-w-7xl mx-auto px-6
- Two-column layout: Primary content (66%) + Sidebar (33%) on desktop
- Three-column diagnostic grid on tablet/desktop
- Single column stack on mobile

**Breakpoints Usage:**
- Mobile: Base styles (single column)
- Tablet: md: prefix (2-column layouts begin)
- Desktop: lg: prefix (full 3-column + sidebar layouts)

---

## Component Library

### Navigation
- **Top Bar**: Fixed header with Zabbix connection status indicator, refresh controls, user menu
- **Sidebar (Desktop)**: Collapsible navigation for Issues, Configuration, History, Settings
- Uses pill-style active states with subtle background highlight

### Dashboard Cards
- **Issue Cards**: Elevated surface with severity indicator strip (left border: 4px colored)
- **Diagnostic Panels**: Bordered containers with header + collapsible content areas
- **Analysis Results**: Expandable accordions showing AI reasoning + suggested fixes
- All cards: rounded-lg, border, shadow-sm, p-6

### Data Display
- **Status Badges**: Rounded-full pills with semantic colors (bg-error/10, text-error)
- **Progress Indicators**: Linear bars for analysis progress with animated gradient
- **Metric Cards**: Grid of small stat displays (value + label + trend indicator)
- **Code Blocks**: bg-surface-elevated, rounded-md, p-4, font-mono with syntax highlighting via PrismJS

### Forms & Inputs
- **Text Inputs**: Dark backgrounds (bg-surface-elevated), rounded-md, border-default, focus:border-info
- **Select Dropdowns**: Custom-styled with dropdown arrow, same styling as inputs
- **Action Buttons**: 
  - Primary: bg-info text-inverse (for "Run Analysis", "Apply Fix")
  - Secondary: border-default bg-transparent (for "View Logs", "Ignore")
  - Danger: bg-error text-inverse (for "Reset Configuration")

### AI Analysis Interface
- **Chat-Style Display**: Messages alternating between user queries and AI responses
- **Thinking Indicator**: Animated pulsing dots in accent color during analysis
- **Fix Suggestions**: Cards with checkbox selection, code preview, and "Apply" CTA
- **Confidence Scores**: Visual bar indicators (0-100%) next to each suggestion

### Overlays
- **Modal Dialogs**: Centered overlay with backdrop blur, max-w-2xl, for detailed diagnostics
- **Toast Notifications**: Top-right corner, slide-in animation, auto-dismiss, semantic colors
- **Loading States**: Skeleton screens with subtle shimmer animation

---

## Animations

**Minimal, Purposeful Only:**
- Page transitions: None (instant for technical tool)
- Modal enter/exit: 200ms ease-out scale + fade
- Toast notifications: 300ms slide-in from right
- Analysis progress: Smooth linear progress bar animation
- Skeleton loading: Subtle shimmer effect (1.5s loop)
- Accordion expand/collapse: 250ms ease-in-out height transition

---

## Icons

**Library:** Heroicons (via CDN)
- Outline style for navigation and secondary actions
- Solid style for status indicators and alerts
- Size: 20px (w-5 h-5) for inline icons, 24px (w-6 h-6) for headers

**Key Icons Needed:**
- Alert/Warning triangles for issues
- Check circles for success states
- Code brackets for configuration
- Refresh/sync for reanalysis
- Lightbulb for AI suggestions
- Server/database for Zabbix connection

---

## Special Considerations

### Real-time Updates
- Use subtle border pulse animation (1 cycle) when new issues detected
- Toast notification for critical alerts
- Live connection status indicator in top bar (green dot = connected)

### Data Visualization
- Use Chart.js or similar for trend graphs
- Consistent color usage: Error (red), Warning (amber), Success (green), Neutral (gray)
- Maintain 4:1 contrast ratio minimum on all graph elements

### Responsive Behavior
- Mobile: Single column, collapsible sidebar as drawer, simplified diagnostic cards
- Tablet: 2-column grid for issues, sidebar remains drawer
- Desktop: Full 3-column + permanent sidebar layout

---

## Accessibility

- Maintain WCAG AA contrast ratios throughout
- Keyboard navigation for all interactive elements (focus visible states)
- Screen reader labels for icon-only buttons
- Error states clearly indicated with both color AND icons/text
- Skip navigation link for keyboard users