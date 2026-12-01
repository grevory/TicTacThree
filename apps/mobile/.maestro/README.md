# Maestro end-to-end flows

These drive a real build of the app the way a screen-reader user would: every tap and check uses
the accessibility labels from `@tictacthree/core` ("Top left, empty", "X wins!").

They need a **development or preview build** (the flows target `com.greg.activelink.TicTacThree`;
Expo Go runs everything under its own ID). On a Mac with Xcode:

```bash
# once
curl -fsSL "https://get.maestro.mobile.dev" | bash

# build and install on a booted simulator, then run every flow
cd apps/mobile
npx expo run:ios            # or: npx expo run:android, with an emulator running
maestro test .maestro/
```

`src/__tests__/maestroFlows.test.ts` replays each flow's taps through the real game rules in Jest,
so a renamed label or a move sequence that no longer leads where a flow expects fails `npm test`
even where Maestro can't run.
