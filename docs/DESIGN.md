# THE PAUSE -- Design System & Visual Guidelines

## 1. Visual Identity & Brand Aesthetics

THE PAUSE is designed to evoke grounded safety, calm, and human dignity. Mental healthcare interfaces often alternate between sterile, intimidating hospital aesthetics or hyper-digitized, pastel "wellness tech" tropes. THE PAUSE deliberately rejects both extremes, choosing an organic, grounding aesthetic centered around warmth and stillness.

### 1.1 The Logo
- **Concept**: Two soft vertical bars evoking a universal "pause symbol" (`||`) positioned beside the wordmark **THE PAUSE**.
- **Execution**: The bars have softly rounded caps (organic pill geometry) rendered in deep forest green (`#2F4A3C`), symbolizing taking a breath, holding space, and stepping back from overwhelm.
- **Wordmark**: Set in **Fraunces** serif, tracked with subtle optical breathing room.

---

## 2. Color Palette (Tokens in `globals.css`)

Our color architecture is built around an earthy forest-and-beige spectrum that reduces eye strain and signals emotional calm:

| Token | Hex | Name / Role | Usage |
|---|---|---|---|
| `--color-background` | `#F5EFE4` | Warm Parchment Beige | Base page canvas background across all patient views. |
| `--color-surface` | `#EBE2D0` | Sandstone Surface | Secondary containers, inputs, tab bars, and subtle borders. |
| `--color-card` | `#FFFDF8` | Alabaster Off-White | Card backgrounds, elevated surfaces, and interactive panels. |
| `--color-primary` | `#2F4A3C` | Deep Forest Green | Primary buttons, brand headers, active tab indicators, and accents. High contrast (>=8.4:1). |
| `--color-secondary` | `#7E9C88` | Muted Sage Green | **Borders, icons, progress bars, and large decorative use ONLY.** Contrast is < 3:1 on beige/card; strictly prohibited for normal body or subtitle text. |
| `--color-text` | `#1F2A24` | Earthy Charcoal | Primary typography, body text, and input values (high contrast >=12.9:1). |
| `--color-text-muted` | `#4F6354` | Deep Moss Slate | Subtitles, hints, secondary copy, and metadata (WCAG AA-safe >=5.6:1 on beige and >=6.3:1 on card). |
| `--color-alert` | `#B5654A` | Terracotta / Warm Clay | **Borders, badge fills, and warning icons ONLY.** Do not use for normal body text. |
| `--color-alert-text` | `#943B22` | Burnt Brick Terracotta | Alert messages, inline errors, and crisis warnings (WCAG AA-safe >=6.3:1 on beige and >=7.1:1 on card). |

> **Accessibility Requirement (WCAG 2.1 AA)**: Any foreground color scoring below 4.5:1 relative to its background must never be used for readable text. Secondary sage (`#7E9C88`) and base alert terracotta (`#B5654A`) are reserved strictly for non-text graphical UI components (borders, badges, icons). All readable text must use `--color-text`, `--color-text-muted`, or `--color-alert-text`.

---

## 3. Typography

The typographic hierarchy balances literary warmth with clinical legibility across English and Hindi:

1. **Headings (`--font-heading`)**:
   - Font: **Fraunces** (optical size 9..144, weights 400, 600, 700).
   - Character: Humanist variable serif with organic warmth, soft serifs, and editorial dignity. Used for page titles, hero headers, and welcoming greetings.
2. **Body & Interface (`--font-body`)**:
   - Font: **Inter** (weights 300, 400, 500, 600).
   - Character: Highly legible neutral grotesque sans-serif engineered for digital screens. Used for form inputs, navigation, assessment questions, and scheduling grids.
3. **Hindi & Devanagari (`--font-devanagari`)**:
   - Font: **Noto Sans Devanagari** (weights 400, 500, 600).
   - Character: Clear, authentic Hindi rendering ensuring equal typographic respect for non-English speakers.

---

## 4. Tone of Voice & Language

- **Calm, Human, and Plain-Spoken**: Speak like a compassionate, grounded human being sitting across the table. Use simple sentences and conversational phrasing.
- **Bilingual First-Class Citizens**: Full parity in English and Hindi. Hindi copy must be written in natural, everyday conversational Hindi (not robotic Google-translated textbook Hindi).
- **Zero Clinical Jargon**: Replace "psychometric inventory" with "short questionnaire", "intake triage" with "getting to know you", "etiology" with "what you are experiencing".
- **Zero Tech Hype Words**: Strictly ban Silicon Valley hype words: "disrupt", "supercharge", "revolutionary", "10x", "hack your mental health". Mental health is not an optimization problem; it is human care.

---

## 5. Anti-Slop / Anti-Generic AI Design Rules

To ensure THE PAUSE never looks like a generic AI-generated template or startup boilerplate, the following rules are mandatory:

- **NO Neon Gradients or Glows**: Avoid purple/cyan linear gradients, blurred glowing blobs, and neon borders. All gradients must be subtle, warm, and natural (e.g. slight tone shifts between `#F5EFE4` and `#EBE2D0`).
- **NO Generic Stock Smiles**: Never use generic stock photography of models grinning unnaturally into the camera or performing exaggerated distress poses with heads in hands.
- **NO Gimmicky Animations**: Ban aggressive 3D parallax, spin-in transforms, bouncing cards, and slow-motion loop hero videos that consume CPU and distract anxious users.
- **Purposeful Micro-Interactions**: Use smooth, understated 150ms ease-out transitions on buttons, hovers, and tab switches. Transitions should feel like paper turning or ink settling.
- **Tactile Depth & Generous Spacing**: Rely on subtle borders (`1px solid #EBE2D0`), soft shadows (`0 4px 12px 0 rgb(31 42 36 / 0.10)`), and generous breathing room (`--space-xl`, `--space-2xl`).

---

## 6. The Three Application Surfaces

### 6.1 Surface 1: Patient Portal
- **Objective**: Maximum emotional ease, low cognitive load, zero intimidation.
- **Characteristics**: Soft warm backgrounds (`#F5EFE4`), large readable touch targets, clear step-by-step progress bars for assessments, and transparent pricing displayed in Indian rupees upfront.

### 6.2 Surface 2: Clinician & Admin Panel
- **Objective**: Distraction-free clinical workflow, high density with legibility, operational clarity.
- **Characteristics**: Crisp white-and-sand surfaces (`#FFFDF8`), high-contrast scheduling grid, structured calendar views for odd hours, markdown note editors with instant auto-save indicators, and prominent verification badges for RCI/NMC registrations.

### 6.3 Surface 3: Public Careers Page
- **Objective**: Welcoming, professional, and respectful recruitment for mental health practitioners.
- **Characteristics**: Transparent breakdown of compensation, emphasis on practitioner autonomy and flexible hours, simple application form with RCI/registration credential capture, and honest communication of clinical values.
