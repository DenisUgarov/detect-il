# Detect Israel — iOS test build

An installable `.ipa` must be compiled and signed on macOS with Xcode using an Apple Developer identity or a registered personal-development device. Windows cannot produce the signed iOS application binary.

The included `ios/App/App.xcodeproj` is the generated native Capacitor project. On a Mac:

1. Install Node.js 22+, pnpm and Xcode.
2. Run `pnpm install`, `pnpm build`, then `npx cap sync ios` in the project folder.
3. Open `ios/App/App.xcodeproj` in Xcode.
4. Select your Apple team and a connected iPhone, then run the app.
5. For an IPA, use **Product → Archive → Distribute App** and choose the appropriate Apple signing method.

The app declares only **Location When In Use**. It does not declare Contacts, Photos, Camera, Microphone, Bluetooth, or Background Location permissions.
