# Pay Later Frontend

A modern React frontend for the Pay Later application, built with TypeScript, Tailwind CSS, and React Query.

## Features

- **User Authentication**: Login and registration with JWT tokens
- **Dashboard**: Credit overview, transaction history, and quick actions
- **Transaction Management**: Create transactions with merchants
- **Loan Management**: Borrow money and repay loans
- **Merchant Portal**: Register as a merchant and view earnings
- **Admin Panel**: System overview and user management
- **Responsive Design**: Mobile-first design with Tailwind CSS

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **React Query** for server state management
- **Zustand** for client state management
- **React Router** for routing
- **React Hook Form** with Zod validation
- **Axios** for API calls
- **Heroicons** for icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on port 8000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components
│   ├── forms/        # Form components
│   ├── layout/       # Layout components
│   └── features/     # Feature-specific components
├── pages/            # Route pages
├── hooks/            # Custom hooks
├── services/         # API services
├── store/            # Zustand stores
├── types/            # TypeScript definitions
├── utils/            # Utility functions
├── constants/        # App constants
└── assets/           # Static assets
```

## API Integration

The frontend integrates with the FastAPI backend through:

- **Authentication**: JWT token-based auth
- **User Management**: CRUD operations for users
- **Transaction Processing**: Create and manage transactions
- **Merchant Operations**: Register and manage merchants
- **Real-time Updates**: React Query for caching and synchronization

## Key Components

### Authentication
- `LoginForm`: User login with validation
- `RegisterForm`: User registration with age-based credit limits
- `ProtectedRoute`: Route protection wrapper

### Dashboard
- `CreditLimitCard`: Credit overview with utilization
- `QuickActions`: Borrow and repay shortcuts
- `TransactionList`: Recent transaction history

### Forms
- `TransactionForm`: Create new transactions
- `BorrowForm`: Request loans
- `RepayForm`: Process repayments
- `MerchantForm`: Register as merchant

### Layout
- `Header`: Navigation with user menu
- `Layout`: Main app wrapper
- `Modal`: Reusable modal component

## State Management

- **React Query**: Server state, caching, background updates
- **Zustand**: Client state (auth, UI state)
- **Local Storage**: Token persistence

## Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Reusable styled components
- **Responsive Design**: Mobile-first approach
- **Dark Mode Ready**: Prepared for theme switching

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Husky for git hooks

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.



