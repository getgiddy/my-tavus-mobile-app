# React to React Native Porting Summary

## Overview

Successfully ported the Tavus CVI web application from React (Vite) to React Native (Expo).

## Files Ported

### Web App Structure (my-tavus-app)
```
src/
├── App.tsx
├── main.tsx
└── components/cvi/
    ├── components/
    │   ├── audio-wave/index.tsx
    │   ├── conversation/index.tsx
    │   ├── cvi-provider/index.tsx
    │   └── device-select/index.tsx
    └── hooks/
        ├── use-cvi-call.tsx
        ├── use-local-camera.tsx
        ├── use-local-microphone.tsx
        ├── use-local-screenshare.tsx
        └── use-replica-ids.tsx
```

### Mobile App Structure (my-tavus-mobile-app)
```
app/(tabs)/index.tsx           # Main screen (ported from App.tsx)
components/cvi/
├── components/
│   ├── audio-wave/index.tsx
│   ├── conversation/index.tsx
│   ├── cvi-provider/index.tsx
│   └── device-select/index.tsx
└── hooks/
    ├── use-cvi-call.tsx
    ├── use-local-camera.tsx
    ├── use-local-microphone.tsx
    ├── use-local-screenshare.tsx
    └── use-replica-ids.tsx
```

## Key Changes by Component

### 1. CVIProvider (`components/cvi/components/cvi-provider/index.tsx`)
**Web**: Uses `DailyProvider` from `@daily-co/daily-react`
```typescript
import { DailyProvider } from "@daily-co/daily-react";
export const CVIProvider = ({ children }) => (
  <DailyProvider>{children}</DailyProvider>
);
```

**Mobile**: Custom context provider managing Daily call object
```typescript
import Daily from "@daily-co/react-native-daily-js";
const CVIContext = createContext<CVIContextType>();
export const CVIProvider = ({ children }) => {
  const [callObject, setCallObject] = useState<DailyCall | null>(null);
  return <CVIContext.Provider value={{callObject, setCallObject}}>{children}</CVIContext.Provider>;
};
```

### 2. use-cvi-call Hook (`components/cvi/hooks/use-cvi-call.tsx`)
**Web**: Uses `useDaily()` hook from `@daily-co/daily-react`
```typescript
const daily = useDaily();
daily?.join({ url, inputSettings: {...} });
```

**Mobile**: Creates and manages Daily call object manually
```typescript
const newCallObject = Daily.createCallObject();
await newCallObject.join({ url });
```

### 3. Conversation Component (`components/cvi/components/conversation/index.tsx`)
**Web**: Uses `DailyVideo` component
```typescript
import { DailyVideo } from "@daily-co/daily-react";
<DailyVideo sessionId={id} type="video" />
```

**Mobile**: Uses `DailyMediaView` component
```typescript
import { DailyMediaView } from "@daily-co/react-native-daily-js";
<DailyMediaView sessionId={id} videoTrack="video" audioTrack="audio" />
```

### 4. AudioWave Component (`components/cvi/components/audio-wave/index.tsx`)
**Web**: Direct DOM manipulation with refs
```typescript
leftBarRef.current.style.height = `${20 + volume * 40}%`;
```

**Mobile**: Animated API
```typescript
const leftBarHeight = useRef(new Animated.Value(20)).current;
Animated.timing(leftBarHeight, { toValue: 20 + volume * 40, ... }).start();
```

### 5. Device Select Components (`components/cvi/components/device-select/index.tsx`)
**Web**: HTML elements with SVG icons
```typescript
<button type="button" onClick={onToggle}>
  <svg>...</svg>
</button>
```

**Mobile**: TouchableOpacity with Ionicons
```typescript
import { Ionicons } from "@expo/vector-icons";
<TouchableOpacity onPress={onToggle}>
  <Ionicons name="mic" size={24} />
</TouchableOpacity>
```

### 6. Styling Approach
**Web**: CSS Modules
```typescript
import styles from "./conversation.module.css";
<div className={styles.container}>
```

**Mobile**: StyleSheet API
```typescript
import { StyleSheet } from "react-native";
<View style={styles.container}>
const styles = StyleSheet.create({ container: {...} });
```

### 7. use-replica-ids Hook
**Web**: Uses `useParticipantIds` hook
```typescript
import { useParticipantIds } from '@daily-co/daily-react';
const replicaIds = useParticipantIds({
  filter: (p) => p.user_id.includes('tavus-replica')
});
```

**Mobile**: Manual participant tracking with events
```typescript
const [replicaIds, setReplicaIds] = useState<string[]>([]);
useEffect(() => {
  const updateReplicaIds = () => {
    const participants = callObject.participants();
    const replicas = Object.entries(participants)
      .filter(([_, p]) => p.user_id?.includes('tavus-replica'))
      .map(([sessionId]) => sessionId);
    setReplicaIds(replicas);
  };
  callObject.on('participant-joined', updateReplicaIds);
  // ...
}, [callObject]);
```

### 8. Camera/Microphone Hooks
**Web**: Use hooks from `@daily-co/daily-react`
```typescript
import { useVideoTrack, useDevices } from '@daily-co/daily-react';
const { isOff } = useVideoTrack(localSessionId);
const { camState } = useDevices();
```

**Mobile**: Manual state tracking with participant events
```typescript
const [isCamMuted, setIsCamMuted] = useState(false);
useEffect(() => {
  const updateCameraState = () => {
    const localParticipant = callObject.participants().local;
    setIsCamMuted(!localParticipant.video);
  };
  callObject.on('participant-updated', updateCameraState);
}, [callObject]);
```

### 9. Environment Variables
**Web**: Vite env vars with `import.meta.env`
```typescript
const apiKey = import.meta.env.VITE_TAVUS_API_KEY;
```

**Mobile**: Expo env vars with `process.env`
```typescript
const apiKey = process.env.EXPO_PUBLIC_TAVUS_API_KEY;
```

### 10. Screen Sharing
**Web**: Full browser screen sharing support
```typescript
daily?.startScreenShare({
  displayMediaOptions: { audio: false, video: {...} }
});
```

**Mobile**: Limited mobile support with platform checks
```typescript
if (Platform.OS === 'ios') {
  Alert.alert('Screen Share', 'Requires Broadcast Upload Extension');
  return;
}
callObject.startScreenShare();
```

## Dependencies Added

### Core Dependencies
- `@daily-co/react-native-daily-js` - Daily.co native SDK
- `jotai` - State management (same as web)
- `@react-native-picker/picker` - Native picker component
- `expo-av` - Audio/video support
- `expo-constants` - Environment variables

### UI Dependencies
- `@expo/vector-icons` - Icon library (replaces inline SVGs)

## Configuration Changes

### app.json
Added permissions for camera and microphone:
```json
{
  "ios": {
    "infoPlist": {
      "NSCameraUsageDescription": "...",
      "NSMicrophoneUsageDescription": "..."
    }
  },
  "android": {
    "permissions": ["CAMERA", "RECORD_AUDIO", "MODIFY_AUDIO_SETTINGS"]
  }
}
```

### Environment Files
Created `.env` with Expo-compatible variable names:
```
EXPO_PUBLIC_TAVUS_API_KEY=...
EXPO_PUBLIC_REPLICA_ID=...
EXPO_PUBLIC_PERSONA_ID=...
```

## Testing Checklist

- [ ] App starts without errors
- [ ] "Start Conversation" button works
- [ ] Camera permission request appears
- [ ] Microphone permission request appears
- [ ] Video call connects successfully
- [ ] Replica video appears
- [ ] Local video preview works
- [ ] Camera toggle works
- [ ] Microphone toggle works
- [ ] Audio visualization animates
- [ ] Leave button disconnects call
- [ ] App returns to start screen after leaving

## Known Issues / TODO

1. **Audio Level Visualization**: May not work perfectly - Daily.co audio level events may need additional setup
2. **Screen Sharing**: Only basic support - iOS requires Broadcast Upload Extension
3. **Device Selection Dropdown**: Only toggle controls implemented, no device picker UI
4. **Error Handling**: Basic implementation - could be enhanced with retry logic
5. **Background Mode**: Not implemented - calls will disconnect when app backgrounds
6. **Network Recovery**: No automatic reconnection logic

## Performance Considerations

- Video components use `memo()` to prevent unnecessary re-renders
- Animated API uses `useNativeDriver: false` (required for height animations)
- Event listeners properly cleaned up in useEffect return functions
- Call objects destroyed on unmount to prevent memory leaks

## Next Steps for Production

1. Add comprehensive error handling and retry logic
2. Implement device selection UI with Picker component
3. Add call quality indicators
4. Implement background mode support
5. Add analytics/logging
6. Test on physical devices (especially for camera/mic)
7. Implement iOS screen sharing with Broadcast Extension
8. Add automated tests
9. Performance profiling and optimization
10. Accessibility improvements (voice over, labels, etc.)
