# Wendy Companion

A mobile companion app for the "Wendy Wu's Training Playlist" on Spotify. This React Native application helps you discover, organize, and enjoy collections of songs called "Wendies" - curated groups of 4 songs.

## Features

- 🎵 **Wendy Discovery**: Browse and filter Wendies by year and creator
- ❤️ **Favorites**: Like/unlike individual songs and entire Wendies
- 🎮 **Smart Player**: Mini player with expandable full-screen view
- 📋 **Custom Queue**: Drag-to-reorder queue management
- 🎨 **Theming**: Light/dark mode with customizable accent colors
- 👤 **User Profiles**: View statistics and contributions by playlist creators
- 📊 **Recap View**: Export and share your favorite songs and Wendies
- 🔄 **Spotify Integration**: Full playback control and device management

## Requirements

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **Expo CLI**: Installed globally (`npm install -g expo-cli`)
- **iOS**: Xcode 14+ and iOS 13+ device/simulator
- **Android**: Android Studio and Android 8+ device/emulator
- **Spotify**: Premium account (required for playback control)

## Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd wendy_companion
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Spotify API

1. Create a Spotify App at [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Add redirect URI: `com.wendycompanion://callback`
3. Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SPOTIFY_CLIENT_ID=your_client_id
EXPO_PUBLIC_SPOTIFY_CLIENT_SECRET=your_client_secret
EXPO_PUBLIC_SPOTIFY_REDIRECT_URI=com.wendycompanion://callback
EXPO_PUBLIC_SPOTIFY_PLAYLIST_ID=your_playlist_id
```

**Note**: The `.env` file is gitignored. Never commit API credentials.

### 4. Run the App

#### Development Server

```bash
npm start
```

#### iOS

```bash
# Simulator
npm run ios

# Physical Device
npm run ios:device
```

#### Android

```bash
npm run android
```

## Project Structure

```
app/                    # Expo Router screens
  (tabs)/              # Tab navigation
    _layout.tsx        # Tab layout configuration
    home.tsx           # Home screen (Wendy list)
    recap.tsx          # Recap/favorites screen
    settings.tsx       # Settings screen
  user/[id].tsx        # User profile screen
  index.tsx            # Login/landing screen
  callback.tsx         # OAuth callback handler
  _layout.tsx          # Root layout

src/
  components/          # Reusable UI components
    Player/            # Player-related components
      ExpandablePlayer.tsx
      FullPlayer.tsx
      QueueModal.tsx
      DeviceModal.tsx
    CustomTabBar.tsx   # Custom tab bar
    WendyCard.tsx      # Wendy display card
    RecapItems.tsx     # Recap screen items
    SortFilterModal.tsx

  config/              # Configuration
    env.ts             # Environment variables
    theme.ts           # Theme definitions
    layout.ts          # Layout constants

  features/            # Feature modules
    auth/              # Authentication
      authStore.ts     # Auth state management
      useSpotifyAuth.ts # OAuth hook

    spotify/           # Spotify API integration
      spotifyService.ts # API calls

    wendy/             # Wendy parsing and management
      wendyService.ts  # Wendy parsing logic
      wendyStore.ts    # Wendy state management

    player/            # Music player
      playerStore.ts   # Player state
      usePlayer.ts     # Player hook

    favorites/         # Favorites management
      favoritesStore.ts # Liked songs/Wendies

    theme/             # Theme management
      themeStore.ts    # Theme state
      useTheme.ts      # Theme hook
```

## Architecture

### State Management

The app uses **Zustand** for state management with persistence:

- **AsyncStorage**: Used for theme preferences, Wendies data, and favorites
- **SecureStore**: Used for sensitive data like auth tokens

### Services

API calls are organized in service files (`*Service.ts`):

- Clean separation between UI and business logic
- Centralized error handling
- Type-safe request/response handling

### Custom Hooks

Features expose custom hooks (`use*.ts`) for component integration:

- Encapsulate feature logic
- Provide clean API for components
- Handle side effects and subscriptions

## Key Concepts

### What is a Wendy?

A "Wendy" is a curated group of 4 songs, separated in the playlist by "The Library - Intro" by Childish Gambino. The app automatically parses the playlist and groups songs into Wendies based on this pattern.

### Player System

- **MiniPlayer**: Collapsed player shown at the bottom of all screens
- **ExpandablePlayer**: Drag gesture to expand into full-screen player
- **Custom Queue**: Manage a user queue that takes priority over the Spotify queue
- **Device Management**: Switch playback between available Spotify devices

### Theme System

- Light/Dark mode support
- Multiple accent color options (Blue, Green, Purple, Orange, Pink)
- Persisted preferences across app launches

## Scripts

```bash
# Development
npm start              # Start Expo dev server
npm run ios           # Run on iOS simulator
npm run ios:device    # Run on physical iOS device
npm run android       # Run on Android emulator/device

# Code Quality
npm run lint          # Run ESLint

# Web (experimental)
npm run web           # Run in web browser
```

## Building for Production

### iOS

1. Configure signing in Xcode
2. Build:
   ```bash
   expo build:ios
   ```

### Android

1. Configure signing in `android/app/build.gradle`
2. Build:
   ```bash
   expo build:android
   ```

## Troubleshooting

### Spotify Authentication Issues

- Ensure redirect URI matches exactly in Spotify Dashboard and `.env`
- Check that Spotify app has required scopes enabled
- For iOS physical devices, ensure proper URL scheme configuration

### Playback Issues

- Spotify Premium account is required for playback control
- At least one active Spotify device must be available
- Check internet connection

### Build Issues

- Clear Metro bundler cache: `expo start -c`
- Clean iOS build: `cd ios && pod install --repo-update`
- Clean Android build: `cd android && ./gradlew clean`

## Technologies

- **React Native**: 0.81.5
- **Expo**: ~54.0
- **TypeScript**: Latest
- **Zustand**: 5.x (State Management)
- **Expo Router**: 6.x (Navigation)
- **React Native Gesture Handler**: 2.x
- **React Native Reanimated**: 4.x

## License

This project is for personal use only.

## Credits

- Playlist curated by FijiJoe and Zay
- Built with ❤️ using React Native and Expo
