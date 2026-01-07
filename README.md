# Malto - cPanel Email Manager

A modern desktop application for managing email accounts across multiple cPanel servers. Built with Electron, React, and TypeScript.

## Features

- **Multi-Server Management**: Connect and manage multiple cPanel servers from a single interface
- **Email Account Operations**: Create, delete, suspend, and unsuspend email accounts
- **Bulk Operations**: Perform actions on multiple email accounts simultaneously
- **Quota Management**: Monitor and adjust email account disk quotas
- **Activity Logging**: Track all operations with detailed activity logs
- **CSV Import/Export**: Import email lists and export configurations
- **Dark Mode**: System-aware theme with manual toggle support
- **Secure Credentials**: API tokens encrypted using Windows Credential Manager
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

## Technology Stack

- **Electron**: 39.x - Cross-platform desktop application framework
- **React**: 19.x - UI library with modern hooks
- **TypeScript**: 5.x - Type-safe development
- **Tailwind CSS**: 4.x - Utility-first CSS framework
- **TanStack Query**: 5.x - Server state management
- **Zustand**: 5.x - Client state management
- **React Hook Form**: 7.x - Form handling with validation
- **Zod**: 4.x - Schema validation
- **Axios**: HTTP client for cPanel API communication
- **electron-store**: Persistent local storage
- **shadcn/ui**: Reusable UI components
- **Radix UI**: Accessible UI primitives

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- Windows OS (for credential encryption features)

## Installation

```bash
# Clone the repository
git clone https://github.com/NiamSky/malto.git

# Navigate to project directory
cd malto

# Install dependencies
npm install
```

## Development

```bash
# Start development server
npm run dev

# Run type checking
npm run typecheck

# Lint code
npm run lint

# Format code
npm run format
```

## Building

```bash
# Build for Windows
npm run build:win

# Build for macOS
npm run build:mac

# Build for Linux
npm run build:linux

# Build without packaging
npm run build:unpack
```

## Project Structure

```
malto/
├── src/
│   ├── main/           # Electron main process
│   │   ├── services/   # Core services (credential store, cPanel API, activity log)
│   │   ├── handlers/   # IPC handlers
│   │   └── types.ts    # TypeScript type definitions
│   ├── preload/        # Preload scripts for IPC
│   └── renderer/       # React application
│       ├── components/ # Reusable UI components
│       ├── hooks/      # Custom React hooks
│       ├── lib/        # Utilities and helpers
│       ├── pages/      # Application pages
│       ├── stores/     # Zustand state stores
│       └── styles/     # Global styles and Tailwind config
├── resources/          # Application resources and icons
└── build/              # Build configuration files
```

## Configuration

### cPanel API Setup

1. Generate a cPanel API token from your cPanel account
2. Add server in the application:
   - Server name
   - Host URL (e.g., `cpanel.example.com`)
   - Username
   - API token
   - SSL verification option

### Environment Variables

The application uses electron-store for persistent configuration. No environment variables are required for basic operation.

## Security

- API tokens are encrypted using the operating system's secure credential storage
- SSL certificate verification can be configured per server
- Context isolation enabled in Electron for security
- No sensitive data stored in plain text

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes using conventional commits
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Recommended IDE Setup

- [Visual Studio Code](https://code.visualstudio.com/)
- Extensions:
  - [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
  - [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
  - [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)

## Acknowledgments

- Built with [electron-vite](https://electron-vite.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
