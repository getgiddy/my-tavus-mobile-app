# Tavus CVI React Native App

This is a React Native port of the Tavus Conversational Video Interface (CVI) web application, built with Expo.

## Features

- ✅ Video calling with Tavus AI replicas
- ✅ Camera and microphone controls
- ✅ Real-time audio visualization
- ✅ Self-view and main video display
- ✅ iOS and Android support
- ⚠️ Screen sharing (limited support on mobile - requires additional setup)

## Architecture

The app has been ported from the web version with the following key changes:

### Dependencies
- `@daily-co/react-native-daily-js` - Native Daily.co SDK for React Native
- `@expo/vector-icons` - Icon library for UI controls
- `expo-constants` - Environment variable management
- `jotai` - State management

### Component Structure

```
components/cvi/
├── components/
│   ├── audio-wave/         # Audio visualization component
│   ├── conversation/        # Main video call interface
│   ├── cvi-provider/       # Daily.co context provider
│   └── device-select/      # Camera/mic/screenshare controls
└── hooks/
    ├── use-cvi-call.tsx           # Call management
    ├── use-local-camera.tsx       # Camera state
    ├── use-local-microphone.tsx   # Microphone state
    ├── use-local-screenshare.tsx  # Screen sharing
    └── use-replica-ids.tsx        # Replica participant tracking
```

### Key Differences from Web Version

1. **Video Rendering**: Uses `DailyMediaView` instead of `DailyVideo` component
2. **Styling**: CSS modules converted to React Native `StyleSheet`
3. **UI Components**: HTML elements replaced with React Native components (`View`, `TouchableOpacity`, etc.)
4. **Context Management**: Custom context provider instead of `DailyProvider` from `@daily-co/daily-react`
5. **Audio Visualization**: Uses Animated API instead of direct DOM manipulation
6. **Screen Sharing**: Limited mobile support with platform-specific handling

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create a `.env` file in the root directory:
   ```
   EXPO_PUBLIC_TAVUS_API_KEY=your_tavus_api_key
   EXPO_PUBLIC_REPLICA_ID=your_replica_id
   EXPO_PUBLIC_PERSONA_ID=your_persona_id
   ```

3. **Run the app**:
   ```bash
   # iOS
   npm run ios

   # Android
   npm run android

   # Start Metro bundler
   npm start
   ```

## Permissions

The app requires the following permissions:

### iOS
- Camera access (`NSCameraUsageDescription`)
- Microphone access (`NSMicrophoneUsageDescription`)

### Android
- `CAMERA`
- `RECORD_AUDIO`
- `MODIFY_AUDIO_SETTINGS`

These are configured in `app.json`.

## Known Limitations

1. **Screen Sharing on iOS**: Requires Broadcast Upload Extension setup (not implemented)
2. **Screen Sharing on Android**: Requires additional permissions and may have platform-specific behavior
3. **Audio Level Visualization**: May require additional Daily.co event setup for real-time audio levels
4. **Device Selection**: Full device switching UI not implemented (only toggle controls)

## Testing

To test the app:

1. Start the app on iOS simulator or Android emulator
2. Tap "Start Conversation" button
3. Grant camera and microphone permissions when prompted
4. Wait for the Tavus replica to join
5. Test the camera, microphone, and screen share controls

## Troubleshooting

### Camera/Microphone not working
- Check that permissions are granted in Settings
- Ensure the app.json has the correct permission declarations
- Restart the app after granting permissions

### Connection issues
- Verify your API key and credentials in `.env`
- Check network connectivity
- Review console logs for error messages

### Video not rendering
- Ensure Daily.co SDK is properly initialized
- Check that the DailyMediaView component has correct sessionId
- Verify participant video tracks are enabled

## Production Considerations

Before deploying to production:

1. **Implement proper error handling** for network failures
2. **Add retry logic** for failed API calls
3. **Implement proper cleanup** for call objects and listeners
4. **Add analytics** to track call quality and issues
5. **Test on physical devices** (not just simulators)
6. **Implement background mode** handling if needed
7. **Add proper loading states** and user feedback
8. **Consider implementing device selection UI** for multiple cameras/microphones

## Resources

- [Daily.co React Native SDK](https://docs.daily.co/reference/react-native)
- [Tavus API Documentation](https://docs.tavus.io/)
- [Expo Documentation](https://docs.expo.dev/)
