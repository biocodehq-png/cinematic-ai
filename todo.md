# CinematicAI Platform - Development TODO

## Core Features

### Navigation & Layout
- [x] Top navigation bar with logo, nav links (Ecosystem, Models, Studio, Gallery, Pricing)
- [x] Sign In / Sign Out buttons with Manus OAuth integration
- [x] Start Creating button in navigation
- [x] Footer with company pages, legal pages, and social links
- [x] Responsive design for mobile, tablet, desktop

### Hero Section
- [x] Full-screen cinematic hero background image
- [x] Compelling headline: "Create Cinematic Worlds with AI"
- [x] Subheadline: "The world's most advanced platform for AI video, image, audio, and music generation"
- [x] Two CTA buttons: "Start Creating Free" and "Explore Ecosystem"
- [x] Scroll indicator or visual cue

### AI Ecosystem Section
- [x] Display six generation types with icons/visuals:
  - [x] AI Video
  - [x] AI Image
  - [x] AI Voice
  - [x] AI Music
  - [x] AI Chat
  - [x] AI Studio
- [x] Show associated model tags for each type
- [x] Elegant card layout with descriptions

### Powered By Section
- [x] Display 17+ AI model cards
- [x] Include models: Kling, Sora, Runway, Seedance, Veo, Nano Banana, GPT Image, Flux, Claude, Gemini, Grok, ChatGPT, etc.
- [x] Category filter tabs (Video, Image, Chat, Audio, AI Studio)
- [x] Model cards with category badges
- [x] Smooth filtering transitions

### AI Studio Section
- [x] Showcase production cockpit features:
  - [x] Scene Generation
  - [x] Storyboarding
  - [x] Timeline Editor
  - [x] Prompt Workflow
  - [x] Asset Management
  - [x] Shot Sequencing
  - [x] Generation History
  - [x] Workspace Persistence
- [x] Feature grid layout
- [x] Studio interface mockup/image

### Creative Workflow Section
- [x] 8-step pipeline visualization:
  - [x] 01 - Idea
  - [x] 02 - Prompt
  - [x] 03 - Storyboard
  - [x] 04 - Keyframes
  - [x] 05 - Video Generation
  - [x] 06 - Voiceover
  - [x] 07 - Music
  - [x] 08 - Export
- [x] Step descriptions
- [x] Visual progression indicator

### Showcase Gallery Section
- [x] Display sample generated content cards
- [x] Show both video and image outputs
- [x] Include titles and model information
- [x] Gallery grid with hover effects
- [x] Sample content: Epic Mountain Journey, The Obsidian Director, Neon Noir Cityscape, etc.

### Pricing Section
- [x] Monthly/Yearly billing toggle
- [x] Four pricing tiers:
  - [x] Starter
  - [x] Professional
  - [x] Studio
  - [x] Enterprise
- [x] Prices in SAR (Saudi Riyal)
- [x] VAT support display
- [x] Feature comparison per tier
- [x] CTA buttons for each tier (Start Free Trial, Get Professional, Get Studio, Contact Sales)

### Authentication
- [x] Manus OAuth Sign In flow
- [x] Sign Out functionality
- [x] User profile/account state management
- [ ] Protected routes (if needed for future features)
- [x] Session persistence

### Design & Polish
- [x] Premium typography and spacing
- [ ] Smooth transitions and animations (filtering, hover effects)
- [x] Consistent color palette (dark theme with accent colors)
- [x] Hover effects on interactive elements
- [ ] Loading states
- [ ] Empty states for filtered model categories
- [x] Responsive design across all breakpoints
- [ ] Accessibility compliance (WCAG)
- [ ] Add Audio and AI Studio models to Powered By section
- [ ] Replace footer placeholder links with real routes or external URLs

### Assets & Media
- [x] Hero background image (cinematic, high-quality)
- [x] AI Studio interface mockup
- [x] Gallery sample images/videos
- [x] Model logos/icons (using lucide-react)
- [x] Generation type icons (using lucide-react)

### Testing & Optimization
- [ ] Vitest unit tests for core components
- [ ] Cross-browser testing
- [ ] Mobile responsiveness verification
- [ ] Performance optimization
- [ ] SEO meta tags

## Completed Items
(None yet)


## Supabase Integration - Phase 2

### Environment & Setup
- [x] Configure Supabase environment variables (URL, Anon Key)
- [x] Set up Supabase client in backend
- [x] Create Supabase database schema

### Database Schema
- [x] Create `projects` table (id, user_id, name, description, status, created_at, updated_at)
- [x] Create `assets` table (id, project_id, user_id, type, name, storage_url, metadata, created_at)
- [x] Create `collections` table (id, project_id, name, description, created_at)
- [x] Create `asset_collections` junction table (asset_id, collection_id)
- [x] Set up Row Level Security (RLS) policies for data protection

### tRPC Procedures
- [x] Create project CRUD procedures (create, read, update, delete)
- [x] Create asset management procedures (upload, delete, list)
- [ ] Create collection management procedures
- [ ] Implement project sharing/collaboration procedures

### UI Components
- [x] Build Project Dashboard page
- [x] Build Asset Library component
- [x] Build Project Editor/Workspace component
- [ ] Build Collection Manager component
- [x] Add project creation/deletion modals

### File Upload & Storage
- [x] Implement asset upload to S3 via server
- [x] Store asset metadata in Supabase
- [x] Implement asset download/preview (with full preview modal)
- [x] Add progress tracking for uploads

### Testing & Deployment
- [ ] Write vitest tests for tRPC procedures
- [x] Write vitest tests for Dashboard UI
- [ ] Write vitest tests for ProjectEditor UI
- [ ] Write vitest tests for AssetLibrary component
- [ ] Test file upload workflows
- [ ] Test RLS policies
- [ ] Verify data persistence across sessions


## Phase 3: AI Generation Features (Manus Built-in APIs)

### Image Generation
- [x] Create tRPC procedure for image generation
- [x] Build ImageGenerator component with prompt input
- [x] Add generated images to asset library
- [ ] Support image editing/variations
- [ ] Display generation history

### AI Chat Integration
- [x] Create tRPC procedure for chat completions
- [x] Build general chat interface for creative prompting
- [x] Build project-integrated chat for prompt assistance
- [ ] Add chat history persistence
- [x] Support markdown rendering in chat

### Voice Transcription
- [x] Create tRPC procedure for audio transcription
- [x] Build file upload transcription
- [x] Build live audio recording transcription
- [x] Display transcription results
- [x] Save transcriptions as assets

### ProjectEditor Integration
- [x] Add tabs for Image Generator, Chat, and Transcription
- [x] Integrate components into workspace
- [x] Add generation progress indicators
- [x] Handle errors gracefully
- [x] Add loading states


## Phase 4: Runway & Fal.ai Video Generation

### Runway Integration
- [x] Create tRPC procedures for video generation
- [x] Build VideoGenerator component
- [x] Implement job status tracking
- [x] Auto-save generated videos to assets

### Fal.ai Integration
- [x] Create tRPC procedures for image generation (FLUX, SDXL)
- [x] Create tRPC procedures for video generation (LTX, Mochi)
- [x] Build FalImageGenerator component
- [x] Build FalVideoGenerator component
- [x] Integrate into ProjectEditor workspace

## Phase 5: Advanced Gallery View

### Gallery Features
- [x] Create AdvancedGalleryView component
- [x] Implement grid and list view modes
- [x] Add filtering by asset type
- [x] Add sorting options (newest, oldest, name, size)
- [x] Implement search functionality
- [x] Add bulk selection and deletion
- [x] Integrate into ProjectEditor as dedicated tab

## Phase 6: Credits & Billing System (Stripe Integration)

### Database Schema
- [ ] Create `user_subscriptions` table (user_id, plan, stripe_customer_id, stripe_subscription_id, status, current_period_start, current_period_end, created_at)
- [ ] Create `user_credits` table (user_id, balance, monthly_allowance, used_this_month, last_reset, created_at, updated_at)
- [ ] Create `credit_transactions` table (user_id, amount, type, description, generation_type, created_at)

### Stripe Setup
- [ ] Add Stripe feature to webdev project
- [ ] Configure Stripe webhook for subscription events
- [ ] Set up Stripe products and prices for each tier

### tRPC Procedures
- [ ] Create subscription.getCurrentPlan procedure
- [ ] Create subscription.createCheckoutSession procedure
- [ ] Create subscription.manageBillingPortal procedure
- [ ] Create credits.getBalance procedure
- [ ] Create credits.getTransactionHistory procedure
- [ ] Create credits.deductForGeneration procedure
- [ ] Create credits.addBonus procedure

### UI Components
- [ ] Build CreditsDisplay component (show balance in header)
- [ ] Build CreditCostWarning component (show cost before generation)
- [ ] Build BillingPage with subscription management
- [ ] Build CreditsHistory component
- [ ] Build UpgradePrompt component (when credits low)

### Generation Integration
- [ ] Update ImageGenerator to check and deduct credits
- [ ] Update VideoGenerator to check and deduct credits
- [ ] Update FalImageGenerator to check and deduct credits
- [ ] Update FalVideoGenerator to check and deduct credits
- [ ] Add credit cost display in generation components

### Subscription Management
- [ ] Implement monthly credit reset logic
- [ ] Handle subscription cancellation
- [ ] Handle subscription upgrade/downgrade
- [ ] Implement free trial logic
- [ ] Create admin dashboard for credit management

### Testing
- [ ] Write tests for credit deduction logic
- [ ] Test Stripe webhook handling
- [ ] Test subscription state transitions
- [ ] Test credit reset on monthly cycle
