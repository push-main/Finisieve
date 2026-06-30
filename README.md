# Finisieve

Finisieve is an advanced AI agent designed to help you manage and understand your financial landscape. It leverages cutting-edge AI to provide insights, automate tasks, and help you make informed decisions about your finances.

## Features

- **Financial Insights**: Get real-time analysis and insights into your spending habits, investments, and overall financial health.
- **Task Automation**: Automate repetitive financial tasks, such as bill payments, budget tracking, and report generation.
- **Decision Support**: Receive AI-driven recommendations to optimize your financial strategies and achieve your goals.
- **Google Integration**: Seamlessly integrate with Google Calendar and Google Tasks to manage your schedule and to-do lists within the financial context.

## Getting Started

Follow these steps to set up and run Finisieve locally.

### Prerequisites

Make sure you have the following installed:

- Node.js (v18 or later)
- npm or yarn
- Git

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/push-main/Finisieve.git
   cd Finisieve
   ```

2. **Install dependencies:**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables:**

   Copy the `.env.example` file to `.env.local` and update the values with your own:

   ```bash
   cp .env.example .env.local
   ```

   Open `.env.local` and provide the necessary API keys and configurations, especially for Google Calendar and Google Tasks integration.

### Running the Development Server

To start the development server, run:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Project Structure

Here's a brief overview of the project's key directories and files:

```
├── app/
│   ├── api/             # API routes for agent functionalities and workspace tasks
│   ├── (marketing)/     # Marketing-related pages
│   ├── dashboard/       # Dashboard pages and components
│   └── ...
├── components/          # Reusable UI components
│   ├── auth/            # Authentication components
│   ├── dashboard/       # Dashboard-specific components
│   └── ui/              # Shadcn/ui components
├── lib/                 # Core logic, utilities, and integrations
│   ├── agent/           # AI agent logic and schema
│   ├── db/              # Database interactions
│   ├── google/          # Google API integrations (Calendar, Tasks)
│   └── ...
├── public/              # Static assets
├── types/               # TypeScript type definitions
├── auth.ts              # NextAuth.js configuration
├── next.config.ts       # Next.js configuration
├── package.json         # Project dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md            # Project README file
```

