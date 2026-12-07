# Phantom Forces Weapon Randomizer - Design Guidelines

## Design Approach
**Reference-Based**: Inspired by futuristic tactical game interfaces (Call of Duty loadout screens, Apex Legends weapon selection) with dark, high-tech aesthetics. Focus on glowing effects, sleek cards, and immersive animations matching Phantom Forces' tactical atmosphere.

## Core Visual Theme
Dark, modern, intense interface with glowing text effects and high-tech immersion. Every element should feel tactical and futuristic with smooth transitions and premium polish.

## Color System

### Background & Base
- Primary Background: 15 8% 8% (very dark charcoal)
- Card Background (unselected): 220 10% 12%
- Card Background (hover): 220 10% 15%
- Tab Background: 220 12% 10%

### Sub-Category Color Coding (Glowing Effects)
**Primary Weapons:**
- ASSAULT RIFLE: 0 85% 60% (red)
- BATTLE RIFLE: 25 90% 55% (orange)
- CARBINE: 50 90% 55% (yellow)
- SHOTGUN: 120 70% 50% (green)
- PDW: 180 85% 55% (cyan)
- DMR: 220 80% 60% (blue)
- LMG: 280 75% 60% (purple)
- SNIPER RIFLE: 320 85% 65% (pink)

**Secondary Weapons:**
- PISTOL: 0 85% 60% (red)
- MACHINE PISTOL: 50 90% 55% (yellow)
- REVOLVER: 120 70% 50% (green)
- OTHER: 220 80% 60% (blue)

**Melee:**
- ONE HAND BLADE: 0 85% 60% (red)
- TWO HAND BLADE: 50 90% 55% (yellow)
- ONE HAND BLUNT: 120 70% 50% (green)
- TWO HAND BLUNT: 220 80% 60% (blue)

**Grenade:**
- FRAGMENTATION: 0 85% 60% (red)
- HIGH EXPLOSIVE: 50 90% 55% (yellow)
- IMPACT: 220 80% 60% (blue)

### Interactive States
- Lock Icon Red: 0 75% 50%
- Unlock Icon Green: 140 65% 50%
- Selected Card Text: 0 0% 0% (black)
- Blur Overlay: 220 10% 5% with 40% opacity

## Typography
- Primary Font: "Rajdhani" (Google Fonts) - futuristic, tactical aesthetic
- Secondary Font: "Inter" (Google Fonts) - clean readability
- Weapon Names: Bold, 1.125rem, with text-shadow glow matching sub-category color (0 0 10px currentColor)
- Sub-Category Headers: Uppercase, bold, 0.875rem, letter-spacing: 0.1em
- Rank Numbers: Bold, 1rem, centered in circles
- Tab Labels: Semibold, 1rem
- Body Text: Regular, 0.875rem

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistent rhythm
- Section padding: p-6 to p-8
- Card padding: p-4
- Grid gaps: gap-4 or gap-6
- Button spacing: px-6 py-3

## Component Specifications

### Main Tab System (4 Rounded Tabs)
- Position: Rank Filter (top-left), Create Custom Weapon (top-right), Generate Loadout (center), Weapon Category (bottom)
- Style: Rounded-lg (0.5rem radius), dark background with subtle border
- Active state: Glowing border effect matching current category color
- Spacing: m-4 between tabs

### Weapon Category Tabs
- Four main tabs: Primary, Secondary, Melee, Grenade
- Slide up/down animation for sub-category sections (300ms ease-in-out)
- Sub-category sections include: Select All/Unselect All toggle button, Remove All button
- Grid layout for sub-categories with clear visual separation

### Weapon Cards
**Structure:**
- Rounded-lg cards with border
- Weapon Name: Center-aligned, glowing text effect (text-shadow: 0 0 10px)
- Rank Circle: Left side, circular badge (w-10 h-10), displays rank number or "-"
- Trash Icon: Right side, subtle hover effect

**States:**
- Default: Outline in sub-category color, transparent background
- Hover: Scale-105 transform, increased glow, slight background lightening
- Selected: Full background fill with sub-category color, text color changes to black
- Locked: Blurred (blur-md), red lock icon centered, overlay effect
- Locked Hover: Clear blur, green unlock icon, full details visible

### Rank Filter Section
- Numerical input bar: Full-width, dark background, glowing focus ring
- Displays "No Rank" placeholder when empty
- Enter key enabled for submission
- Lock/unlock icons: Font Awesome lock/unlock-alt icons

**Weapons Unlocked Display:**
- Two text sections: "Weapons Unlocked On: <Rank>" and "Weapons To Be Unlocked Next: <Rank>"
- 4×4 grid layout for sub-categories
- Weapon names colored by sub-category
- Clear category separation with dividers

### Create Custom Weapon
**Layout Order:**
1. Category dropdown
2. Sub-category dropdown (filtered)
3. Weapon Name input
4. Rank number input
5. "No Rank" toggle switch
6. Add button with notification

**Features:**
- Toast notification on successful add (top-right, 3s duration, success green)
- Auto-sort: No Rank weapons at top, then ascending by rank
- Data persistence for dropdown selections

### Generate Loadout
**Layout:**
- Four checkboxes (Primary, Secondary, Melee, Grenade) in row
- Two prominent buttons: "Randomize!" and "Surprise Me!"
- Large display box (min-h-96) for generated cards
- Weapon cards auto-centered within display box

**Randomization Animation (9 seconds total):**
- Stage 1 (0-3s): Category field cycles rapidly, decelerating to final selection
- Stage 2 (3-6s): Sub-category field cycles rapidly, decelerating to final selection
- Stage 3 (6-9s): Weapon Name & Rank cycle together (synchronized), decelerating to final selection
- Animation: Keyframe-based with cubic-bezier easing for deceleration
- Multiple cards animate independently and simultaneously
- Cards start as blank placeholders before animation begins

## Animations & Transitions
- Card hover: transform scale-105, 200ms ease-out
- Tab slides: 300ms ease-in-out with translateY
- Glow effects: Subtle pulse animation on active elements (2s duration)
- Lock/unlock: Fade transition 150ms
- Blur effects: transition-all 200ms
- Randomizer animation: Custom keyframes with deceleration curve

## Interactive Feedback
- All buttons: Subtle scale on press (active:scale-95)
- Hover states: Increased glow intensity, slight background shift
- Click feedback: Brief highlight flash (100ms)
- Disabled states: Reduced opacity (60%), no hover effects

## Icons
Use Font Awesome via CDN:
- Trash icon: fa-trash-alt
- Lock icon: fa-lock
- Unlock icon: fa-unlock-alt
- Check icon: fa-check (for selections)
- Plus icon: fa-plus (add custom weapon)

## Data Persistence Indicators
- Subtle saved indicator (checkmark fade-in) after successful operations
- Form fields retain last-used values
- Selection states persist across page refreshes

## Accessibility
- Focus rings: 2px solid with sub-category color at 50% opacity
- Keyboard navigation fully supported
- ARIA labels for icon-only buttons
- High contrast maintained even with dark theme
- Screen reader announcements for randomization results

## Responsive Considerations
- Desktop-first design (1920×1080 optimal)
- Tabs reorganize to vertical stack on mobile
- Weapon cards grid adjusts: 4 columns desktop → 2 columns tablet → 1 column mobile
- Touch-friendly targets (min 44×44px)