# Tavus CVI React Native Mobile App

## Project Overview

This is a **React Native mobile app** (iOS/Android) built with **Expo** that integrates Tavus AI conversational video replicas using Daily.co's WebRTC infrastructure. The app was ported from a React web application and uses a custom Daily.co integration pattern specific to React Native.

## Architecture

### Core Video Call Pattern

This app uses **manual Daily.co call object management** instead of Daily's React hooks:

1. **CVIProvider** (`components/cvi/components/cvi-provider/index.tsx`) - Custom context holding the Daily `callObject`
2. **useDailyContext()** - Hook to access the call object (not `useDaily()` from web SDK)
3. All video state is tracked via **event listeners** on the call object, not hooks

```tsx
// ❌ DON'T use Daily React hooks (web-only)
import { useDaily, useParticipantIds } from "@daily-co/daily-react";

// ✅ DO use manual event handling
const { callObject } = useDailyContext();
useEffect(() => {
	callObject.on("participant-joined", handler);
	return () => callObject.off("participant-joined", handler);
}, [callObject]);
```

### Video Rendering Components

- **DailyMediaView** - React Native video component (NOT `DailyVideo` from web)
- Tracks: `videoTrack="video"` or `"screenVideo"` for screen sharing
- Props: `sessionId`, `mirror`, `zOrder` for layering

### State Management Pattern

Track participant state by listening to Daily events and managing local state:

```tsx
const [state, setState] = useState(initialValue);
useEffect(() => {
	if (!callObject) return;
	const handler = () => {
		const participants = callObject.participants();
		// Extract state from participants object
	};
	callObject.on("participant-updated", handler);
	return () => callObject.off("participant-updated", handler);
}, [callObject]);
```

See `use-replica-ids.tsx`, `use-local-camera.tsx` for examples.

## Key Conventions

### Component Structure

- **Memoization**: All CVI components use `memo()` - video components are expensive
- **Display Names**: Set `ComponentName.displayName = "ComponentName"` for debugging
- **Styling**: Use `StyleSheet.create()` - never inline styles objects
- **Icons**: Use `@expo/vector-icons/Ionicons` for all UI icons

### Environment Variables

Use Expo's `EXPO_PUBLIC_` prefix for client-side env vars:

```tsx
process.env.EXPO_PUBLIC_TAVUS_API_KEY;
process.env.EXPO_PUBLIC_REPLICA_ID;
process.env.EXPO_PUBLIC_PERSONA_ID;
```

### Tavus Integration Flow

1. Call Tavus API to create conversation → receive `conversation_url`
2. Create Daily call object: `Daily.createCallObject()`
3. Join with URL: `callObject.join({ url: conversation_url })`
4. Wait for replica (identified by `user_id` containing `'tavus-replica'`)
5. Render replica video with `DailyMediaView`

## Common Tasks

### Running the App

```bash
npm start          # Start Metro bundler
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
```

### Adding a New Video Control

1. Create hook in `components/cvi/hooks/` - follow `use-local-camera.tsx` pattern
2. Listen to participant events on `callObject`
3. Call Daily methods (`setLocalVideo()`, `setLocalAudio()`, etc.)
4. Create UI component in `device-select/` - use `TouchableOpacity` + `Ionicons`
5. Add to `Conversation` footer controls

### Handling Permissions

iOS/Android require runtime permissions for camera/mic. Configured in `app.json`:

```jsonc
"ios": {
  "infoPlist": {
    "NSCameraUsageDescription": "...",
    "NSMicrophoneUsageDescription": "..."
  }
}
```

Daily.co SDK handles permission requests automatically on first call.

### Animation Pattern

Use React Native's `Animated` API (see `audio-wave/index.tsx`):

```tsx
const animValue = useRef(new Animated.Value(0)).current;
Animated.timing(animValue, {
	toValue: newValue,
	duration: 100,
	useNativeDriver: false, // Required for height/layout animations
}).start();
```

## Critical Files

- **`app/(tabs)/index.tsx`** - Main screen, Tavus API integration, conversation flow
- **`components/cvi/components/cvi-provider/index.tsx`** - Daily call object context
- **`components/cvi/hooks/use-cvi-call.tsx`** - Join/leave call lifecycle
- **`components/cvi/components/conversation/index.tsx`** - Video UI, participant rendering
- **`components/cvi/hooks/use-replica-ids.tsx`** - Identifies Tavus replica participants

## Platform Considerations

### Screen Sharing

- **iOS**: Requires Broadcast Upload Extension (not implemented) - show alert
- **Android**: Requires additional permissions, limited support
- Check `Platform.OS` before enabling features

### Video Performance

- Set `zOrder` on `DailyMediaView` for proper layering
- Use `mirror={true}` only for local preview
- Consider disabling video when app backgrounds (not implemented)

## Troubleshooting

**Video not rendering?** Check that:

- `callObject` is not null
- Participant has `video: true` in `callObject.participants()`
- `sessionId` matches participant's `session_id`
- `DailyMediaView` has correct `videoTrack` prop

**Replica not appearing?** Verify:

- Tavus API returned valid `conversation_url`
- Replica's `user_id` contains `'tavus-replica'`
- Listen to `'participant-joined'` event to confirm replica joined

**State not updating?** Ensure:

- Event listeners are registered on `callObject`
- Cleanup function removes listeners
- Dependencies array includes `callObject`
