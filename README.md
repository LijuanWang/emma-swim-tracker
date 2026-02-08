# 🏊 Emma Swim Tracker

A modern, production-ready web application for tracking swim performance, training data, and personal fitness. Built with Next.js, Tailwind CSS, and Recharts.

## Features

### Emma's Swim Performance
- **Meet Results** — Log swim meet results with event, time, competition, and notes
- **Time Standards** — Configurable 3A / 4A / Sectionals qualification thresholds
- **Auto Qualification** — Automatic comparison against standards with badge display
- **Personal Bests** — Highlighted PBs with progression tracking
- **Time Charts** — Line charts showing improvement per event over time

### Emma's Growth & Training
- **Height Tracking** — Periodic height entries with growth curve chart
- **Training Attendance** — Practice logging with planned/attended tracking
- **Training Analytics** — Weekly volume, monthly attendance rate, trend charts

### My Swim & Fitness
- **Calendar Logging** — Click-to-log calendar interface for swim sessions
- **Weight Tracking** — Weight entries with trend visualization
- **Correlation Analysis** — Training volume vs weight overlay chart with insights
- **CSV Export** — Export any data category to CSV

### Dashboard
- Summary cards for both trackers
- Qualification status at a glance
- Weekly training summaries
- Weight trend snapshot
- Quick action buttons

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 14 | Full-stack React framework (App Router) |
| Tailwind CSS | Utility-first styling |
| Recharts | Data visualization charts |
| jose | JWT authentication |
| JSON files | Simple file-based data persistence |

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation

```bash
cd emma-swim-tracker
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Default Login
- **Username:** `admin`
- **Password:** `swimfast2024`

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
emma-swim-tracker/
├── data/                    # JSON data storage
│   ├── meets.json           # Meet results
│   ├── standards.json       # Time standards (3A/4A/Sectionals)
│   ├── height.json          # Height measurements
│   ├── training.json        # Training attendance
│   ├── my-swims.json        # Personal swim sessions
│   ├── my-weight.json       # Weight entries
│   └── users.json           # User config
├── src/
│   ├── app/
│   │   ├── api/             # REST API routes
│   │   ├── emma/            # Emma's pages (meets, standards, growth, training)
│   │   ├── my/              # Personal pages (swims, weight)
│   │   ├── login/           # Login page
│   │   ├── page.js          # Dashboard
│   │   └── layout.js        # Root layout
│   ├── components/          # Reusable React components
│   │   ├── Navbar.js
│   │   ├── StatsCard.js
│   │   ├── MeetForm.js
│   │   ├── TimeChart.js
│   │   ├── HeightChart.js
│   │   ├── TrainingChart.js
│   │   ├── SwimCalendar.js
│   │   ├── WeightChart.js
│   │   ├── CorrelationChart.js
│   │   └── QualificationBadge.js
│   ├── lib/                 # Utilities
│   │   ├── auth.js          # JWT auth helpers
│   │   ├── storage.js       # JSON file read/write
│   │   ├── timeUtils.js     # Swim time parsing/formatting
│   │   └── constants.js     # App constants
│   └── middleware.js         # Auth middleware
├── package.json
├── tailwind.config.js
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth` | Login |
| DELETE | `/api/auth` | Logout |
| GET/POST/PUT/DELETE | `/api/meets` | Meet results CRUD |
| GET/PUT | `/api/standards` | Time standards |
| GET/POST/DELETE | `/api/height` | Height entries |
| GET/POST/PUT/DELETE | `/api/training` | Training sessions |
| GET/POST/PUT/DELETE | `/api/my-swims` | Personal swims |
| GET/POST/DELETE | `/api/my-weight` | Weight entries |
| GET | `/api/export?type=meets` | CSV export |

## Customization

### Time Standards
Navigate to **Standards** page → click **Edit Standards** → modify times → **Save**.

### Password
Edit `src/lib/auth.js` and change the `DEFAULT_PASSWORD` constant.

### Adding Events
Edit `src/lib/constants.js` to add/remove swim events.

## Mock Data
The app comes preloaded with realistic mock data spanning 2024-2026 including meet results, training sessions, swim logs, and weight entries.
