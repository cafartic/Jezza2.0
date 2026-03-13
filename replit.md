# AFL Tipping Dominator

## Overview

AFL tipping competition helper mobile app built with Expo React Native. Styled in Geelong Cats navy and white with horizontal stripe motifs throughout.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Mobile framework**: Expo SDK 54 + Expo Router
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (not yet used; data is generated)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (AFL data routes)
│   └── afl-tipper/         # Expo mobile app
│       ├── app/
│       │   ├── _layout.tsx         # Root layout with providers
│       │   ├── (tabs)/
│       │   │   ├── _layout.tsx     # Tab bar (NativeTabs/Classic)
│       │   │   ├── index.tsx       # Tips tab - match listing
│       │   │   ├── ladder.tsx      # Ladder/standings tab
│       │   │   └── record.tsx      # My Record - personal tipping stats
│       │   └── match/[id].tsx      # Match detail with AI tips
│       ├── components/
│       │   ├── StripedHeader.tsx   # Navy/white striped header (Cats branding)
│       │   ├── MatchCard.tsx       # Match card with odds, form, tipping
│       │   ├── TeamLogo.tsx        # Team logo circles with team colors
│       │   ├── FormDots.tsx        # W/L/D form dots display
│       │   ├── InjuryList.tsx      # Injury status list
│       │   ├── ConfidenceMeter.tsx # AI confidence progress bar
│       │   ├── SkeletonLoader.tsx  # Loading skeletons
│       │   └── ErrorBoundary.tsx   # Error boundary
│       ├── context/
│       │   └── TippingContext.tsx  # Tips state (AsyncStorage persistence)
│       └── constants/colors.ts    # Geelong Cats navy theme
├── lib/
│   ├── api-spec/           # OpenAPI spec (AFL matches, tips, standings)
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM (not yet used)
```

## Features

- **Tips Tab**: Browse all Round X matches, see betting odds, form, expert/public tip percentages, submit your own tips by tapping teams
- **Match Detail**: Full analysis page with AI recommendation, confidence meter, head-to-head, injuries, weather, expert tips breakdown
- **Ladder Tab**: Full AFL ladder with Geelong Cats highlighted, finals zones marked, form column
- **My Record Tab**: Track tipping accuracy, correct/wrong/pending counts, current winning streak, form history

## Color Scheme

- Primary: `#003087` (Geelong Cats navy)
- Background: `#0A0F1E` (deep dark navy)
- Cards: `#111827`
- Accent: `#4A90D9` (light blue for odds)
- Gold: `#F0C040` (AI recommendations)
- W/L/D: Green `#2ECC71` / Red `#E74C3C` / Grey `#8BA5C8`

## API Routes

- `GET /api/afl/matches?round=Round+3` - Upcoming matches with odds, form, injuries
- `GET /api/afl/matches/:matchId/tip` - AI tip recommendation for a match
- `GET /api/afl/standings` - Current AFL ladder

## Packages

All in `artifacts/afl-tipper/package.json` - pre-installed with Expo scaffold.
Key additions: `@react-native-async-storage/async-storage`, `expo-glass-effect`, `expo-symbols`
