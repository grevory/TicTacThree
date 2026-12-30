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

Every flow starts on Home. `play-computer.yaml` plays Easy, whose moves are random, so it never
names the computer's squares: it taps the first square labelled exactly "…, empty" until someone
wins. That relies on Maestro matching a text selector against the **whole** label, so a square on
the computer's turn ("…, empty, computer's turn") is never tapped. The Jest model plays the flow
against ten different dice to check it always reaches a result.

Not yet run on a device: if Maestro turns out to match part of a label, `play-computer.yaml` would
tap during the computer's turn (a harmless no-op, but the loop could spin); report it.
