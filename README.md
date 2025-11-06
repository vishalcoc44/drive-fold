# Secure Drive Portal

A modern Next.js application with OTP authentication and Google Drive integration for secure file management.

## Features

- 🔐 **OTP Authentication** - Secure login with email-based OTP
- 📁 **Folder Management** - Create and organize folders
- 📤 **Upload Images** - Upload images that sync to Google Drive
- 👁️ **View & Download** - View and download files anytime
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS
- ⚡ **Optimized** - Built for Vercel with optimized reads & requests

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Google Cloud Project with Drive API enabled
- Gmail account for sending OTP emails

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ankit
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Fill in your configuration values


## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI + shadcn/ui
- **Authentication:** JWT + OTP
- **Storage:** Google Drive API
- **Email:** Nodemailer
- **Deployment:** Vercel


