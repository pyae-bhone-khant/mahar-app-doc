# Mahar Brand Design System

Last updated: 2026-12-23

## Official reference

The Mahar website was inspected in a browser and by reading its publicly rendered styles.

The following values are verified from the official page:

| Token | Verified value | Source |
|---|---|---|
| Primary button | `#1e40af` | Official “Watch Now” button uses `rgb(30, 64, 175)`, Tailwind `blue-800` |
| Primary hover | `#1e3a8a` | Official hover utility is `blue-900` |
| Secondary/navigation surface | `#0f172a` | Official primary button/navigation utility uses `slate-900` (`rgb(15, 23, 42)`) |
| Accent/border | `#38bdf8` | Official sky-blue utility border/text uses `rgb(56, 189, 248)` |
| Navigation | 64px fixed, translucent dark backdrop, medium shadow | Official navigation classes |
| Button radius | 12px | Official “Watch Now” button |
| Get Application radius | 6px | Official compact application button |
| Typography | Inter | Official page computed font family |
| Heading weight | 800 | Official H1 computed weight |
| Section heading weight | 700 | Official H2 computed weight |

## Neutral fallbacks

The following values are neutral documentation-interface fallbacks, not claimed as official Mahar brand colors:

- Background: `#ffffff`
- Surface: `#f8fafc`
- Text: `#202124`
- Muted text: `#687078`
- Border: `#e2e8f0`

## Central configuration

- Brand constants: [app/config/brand.ts](/home/pbk/Desktop/mahar-doc/app/config/brand.ts)
- Theme mappings: [app/config/theme.ts](/home/pbk/Desktop/mahar-doc/app/config/theme.ts)
- CSS variables and modes: [app/styles/theme.css](/home/pbk/Desktop/mahar-doc/app/styles/theme.css)
- Component styling: [app/globals.css](/home/pbk/Desktop/mahar-doc/app/globals.css)

## Customizing the theme

To change the primary brand color, update `maharBrand.primary` in `app/config/brand.ts` and `--mahar-primary` in `app/styles/theme.css`. The first value is used by server-side PowerPoint export; the second is used by all web components and print styles.

Update hover, secondary, accent, background, surface, text, muted, and border values in the same two configuration locations. Avoid introducing hardcoded design values in individual components.

## Typography

- Font family: Inter, with Arial and Helvetica fallbacks
- Homepage hero: 40–52px
- Article title: 34–42px
- Article H2: 28px (24px on mobile)
- Body text: 17px with 1.7 line height
- Sidebar links: 15–16px
- Breadcrumbs, metadata, captions: 14px
- Body weight: 400
- Navigation/action weight: 700
- Display heading weight: 800

## Spacing and radius

- Small radius: 6px
- Standard radius: 12px
- Large radius: 16px
- Small spacing token: 4px
- Medium spacing tokens: 8px, 12px, 16px
- Large spacing tokens: 24px, 32px

## Component rules

- Headers use the verified secondary navy surface.
- Primary actions use the verified blue primary.
- Sky-blue is reserved for accent, focus, and compact navy button borders.
- Cards use a neutral surface, clear border, and restrained shadow.
- Active sidebar links use the primary brand color.
- Callouts use semantic neutral/blue/tip/warning treatments backed by shared variables.
- Focus indicators use the accent color and remain visible on keyboard navigation.
- Print output uses the same brand primary and secondary values.
- PowerPoint export imports the brand constants rather than maintaining a separate color palette.

## Theme modes

The default is the official-style light theme.

An optional dark theme is available:

- A manual toggle cycles light, dark, and system preferences.
- Manual selection is persisted in `localStorage`.
- If no manual value exists, the page initially uses the light theme.
- Dark mode uses the same Mahar blue and sky-blue accents.
- All component colors resolve through the semantic tokens in `app/styles/theme.css`; components must never use hardcoded color literals. Callouts, status badges, placeholders, icon tints, cards, overlays, and form controls each have dedicated light/dark token pairs.

## Accessibility

- Use 16px or larger body text.
- Keep article content under a comfortable reading width.
- Maintain visible 3px accent focus indicators.
- Use semantic headers, navigation, summaries, buttons, and labels.
- All media requires descriptive alt text or a clearly explained placeholder.
