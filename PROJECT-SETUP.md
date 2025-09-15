# FOXYBD E-commerce Platform - Setup Guide

## Project Overview
A comprehensive e-commerce platform for the Bangladesh market with intelligent search, product recommendations, and advanced features.

## Technology Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: TanStack Query (React Query v5)
- **Authentication**: Passport.js with session-based auth

## Prerequisites
- Node.js 18+ installed
- PostgreSQL database
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
- Create a PostgreSQL database
- Set the `DATABASE_URL` environment variable in `.env` file:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/foxybd
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/foxybd
NODE_ENV=development
SESSION_SECRET=your-secret-key-here
```

### 4. Database Migration
Run the database schema setup:
```bash
npm run db:push
```

### 5. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Production Deployment

### 1. Build for Production
```bash
npm run build
```

### 2. Environment Variables
Set these environment variables in your production environment:
- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV=production`
- `SESSION_SECRET`: Strong secret key for sessions

### 3. Start Production Server
```bash
npm start
```

## Features
- User authentication and authorization
- Product catalog with categories and brands
- Intelligent search with AI-powered recommendations
- Shopping cart and checkout system
- Admin dashboard for product management
- Responsive design for mobile and desktop
- Image gallery with multi-image support
- Order tracking and management
- Customer reviews and ratings
- Wishlist functionality

## Admin Access
- **Email**: admin@example.com
- **Password**: password123

## Database Schema
The application automatically creates the required database tables on first run:
- users (authentication and profiles)
- products (product catalog)
- categories (product categories)
- product_images (multi-image support)
- orders (order management)
- cart_items (shopping cart)
- wishlist_items (user wishlists)
- reviews (product reviews)
- hero_banners (homepage banners)

## API Endpoints
- **Authentication**: `/api/auth/*`
- **Products**: `/api/products/*`
- **Search**: `/api/search`
- **Cart**: `/api/cart/*`
- **Orders**: `/api/orders/*`
- **Admin**: `/api/admin/*`

## Support
For technical support or questions, contact the development team.

---
**FOXYBD E-commerce Platform** - Built with modern web technologies for optimal performance and user experience.