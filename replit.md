# Aria Waifu - Premium Gallery

## Overview

This is a Telegram Mini App for an adult-themed premium image gallery with a key-based unlocking system. Users earn keys by watching ads or through referrals to unlock premium images from various anime/waifu APIs. The application features a modern dark theme with neon accents and is built as a full-stack web application optimized for mobile devices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/bundling
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Optimized for Telegram Mini App with responsive layouts

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful API with JSON responses
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Telegram WebApp authentication integration
- **Session Management**: Session-based authentication using Telegram user data

### Database Schema
- **Users Table**: Stores Telegram user data, key balances, referral codes, and daily ad tracking
- **Images Table**: Manages image metadata, categories, sources, and unlock costs
- **Unlocked Images**: Junction table tracking user-image unlock relationships
- **Referrals**: Tracks referral relationships and earned rewards

### Key Features
- **Dual Unlock System**: Images can be unlocked using keys or by watching ads
- **Referral System**: Users earn keys by inviting friends via unique referral codes
- **Daily Ad Limits**: Prevents abuse with 200 ads per day limit per user
- **Multi-Source API**: Integrates with waifu.pics, waifu.im, and nekosapi for diverse content
- **Premium Tiers**: Different unlock costs for standard vs premium content

### Mobile Integration
- **Telegram WebApp**: Native integration with Telegram Mini App SDK
- **PWA Features**: Optimized for mobile with touch-friendly interactions
- **Ad Integration**: LibTL ad network integration for monetization

## External Dependencies

### Third-Party APIs
- **waifu.pics API**: Primary source for SFW/NSFW anime images
- **waifu.im API**: Secondary image source with API key authentication
- **nekosapi**: Additional anime image provider for random content
- **Jikan API**: Anime metadata and information (mentioned but not actively used)

### Database & Infrastructure
- **Neon Database**: PostgreSQL-compatible serverless database
- **Supabase**: Database infrastructure (project ID: mydhyaxtbxxnlsfietry)

### Ad Networks & Monetization
- **LibTL (9687130)**: Primary ad network for rewarded video ads
- **Telegram WebApp SDK**: User authentication and app integration

### Development Tools
- **Drizzle Kit**: Database schema management and migrations
- **Vite**: Development server and build tooling
- **ESBuild**: Production bundling for server code
- **TypeScript**: Type safety across frontend and backend