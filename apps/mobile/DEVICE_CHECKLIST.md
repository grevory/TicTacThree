# Device checklist

What the automated tests can't cover: real screen readers, real text sizes, motion settings, the
silent switch and how haptics feel. Run it on at least one iPhone and one Android phone before each
release. Every step says what you should see or hear; anything else is a bug.

## 0. Get the app onto a phone

- **Most of this list:** `npm run mobile` from the repo root, then scan the QR code with Expo Go.
- **Icon, splash and Maestro flows** (sections 8 and 9) need a real build, because Expo Go shows
  its own icon and ID. From the repo root:

  ```bash
  cd apps/mobile
  npx eas-cli@latest login   # once per machine (the project is already linked in app.json)
  npx eas-cli@latest build --profile preview --platform android   # or --platform ios
  ```

  Install from the link EAS gives you. On Android, let EAS generate the keystore the first time. iOS
  internal builds need the phone's UDID registered; EAS walks you through it.

Run Expo and EAS commands from **`apps/mobile`**, never the repo root. From the root, Expo doesn't
find the app: it asks for a package name, then creates a stray `android/` folder and `app.json` and
adds Expo to the root `package.json`, none of which is the real app.

Reset between runs: delete the app (or clear Expo Go's data) so it starts as a first launch.

## 1. First launch

- [ ] On a fresh install, **How to play** opens by itself over **Home**.
- [ ] It shows two rules (a placed X, then a cracked X that wobbles), the strategy tip, **Got it**,
      and "Open this again any time with ? the ? button."
- [ ] Close it with **Got it**. Quit the app fully and reopen it: it **stays closed**.
- [ ] Reinstall, then close it each other way in turn (**×**, swipe down, tap outside, Android
      **Back**). Each time, it stays closed after a relaunch.
- [ ] **?** opens it again at any time, on Home and in a game.
- [ ] Come back to Home from a game: How to play does **not** open by itself again.

## 1b. Home and playing the computer

- [ ] Home shows the title, the little board, **Play the computer** with **Easy** and **Hard**, an
      **or** line, then **Play a friend**, Sound and Vibration.
- [ ] **Play a friend** opens a game with Player 1 (X) and Player 2 (O), and no "vs Computer" line.
- [ ] **Easy** opens a game that says "vs Computer · Easy", with **You** (X) and **Computer** (O).
- [ ] After your move, the Computer card says **Thinking**, the squares can't be tapped, and about
      half a second later its O drops in with the same sound and tap as yours.
- [ ] Easy can be beaten: it sometimes misses a block.
- [ ] **Play again** (or **New game**): the computer is X and moves first; the game after that, you
      are X again. The tally follows You and Computer, not X and O.
- [ ] **Hard** opens without a noticeable pause, and its first move takes no longer than the rest.
      When Hard goes first, it can't be beaten.
- [ ] **Home** goes back to Home; starting another game there starts the tally at 0 again.

## 2. VoiceOver (iOS) and TalkBack (Android)

Turn on: iOS Settings › Accessibility › VoiceOver. Android Settings › Accessibility › TalkBack.

- [ ] On launch with How to play open, focus starts on its title, "How to play, heading".
- [ ] Swiping through the sheet reads the rules, the tip, then "Got it, button", and the reopen
      hint as one sentence. Pictures are not read.
- [ ] On the game, swiping goes: the "How to play" button, then each player card as one phrase
      ("Player 1, X, your turn"), then the headline and hint, then the nine squares left to right,
      top to bottom ("Top left, empty, button"), then New game, Sound and Vibration.
- [ ] Sound and Vibration read as switches with their state ("Sound, switch, on").
- [ ] Double-tap an empty square: you hear the status change ("O's turn. Get three in a row to
      win."). On iOS it's not cut off by the square's own label.
- [ ] Filled squares read their piece and are dimmed or disabled ("Top left, X, dimmed").
- [ ] With three pieces down, your oldest reads "…, leaves on your next move", and the hint says
      "Place a piece and your cracked X pops off."
- [ ] On a win you hear "X wins! Across the top in 5 moves." (or the line you made), and focus
      moves to **Play again**.
- [ ] No decorative item gets focus: no pieces, crown, strike, confetti or icons on their own.
- [ ] On Home: "Play the computer, heading", then "Play the computer, Easy, button" and "Play the
      computer, Hard, button", then "Play a friend, button". The little board and the "or" line
      are skipped.
- [ ] Against the computer: after your move you hear "Computer's turn…". While it thinks, empty
      squares read "…, empty, computer's turn" and are dimmed or disabled.
- [ ] When it has moved you hear where, then the status: "Computer played top left. Your turn. …".

## 3. Large text

iOS Settings › Accessibility › Display & Text Size › Larger Text: turn on Larger Accessibility
Sizes and drag to the largest. Android Settings › Display › Font size and Display size: largest.

- [ ] Text grows. The headline grows only a little, and the title, buttons and board stay usable.
- [ ] Nothing is cut off or overlapping. If it doesn't all fit, the game screen **scrolls**, and
      New game, Sound and Vibration are reachable.
- [ ] Every square is still easy to hit (at least about a fingertip, 44 pt).
- [ ] The How to play sheet scrolls to **Got it**.

## 4. Bold Text

iOS Settings › Accessibility › Display & Text Size › Bold Text. Android: Settings › Display ›
Bold text, where available.

- [ ] Text stays readable and nothing wraps badly or clips.

## 5. Reduce Motion

iOS Settings › Accessibility › Motion › Reduce Motion. Android Settings › Accessibility ›
Remove animations (or Color and motion).

- [ ] With it **off**: pieces drop in with a small bounce, the cracked piece wobbles every couple of
      seconds, a popped piece bursts into six chips, and "X wins!" gently pulses.
- [ ] With it **on**: none of that moves. The crack is still shown, pieces simply appear and
      disappear, and the win doesn't pulse. Confetti and the strike still show (they don't move).

## 6. Sound and haptics

- [ ] Placing a piece: a soft clack and a light tap. A piece popping off: a pop and a firmer tap,
      felt as a separate tap from the clack. A win: the chime and the success buzz.
- [ ] Right after launch, the **very first** placement clacks and the first pop pops (on Android
      these used to be silent).
- [ ] Play two or three games: the pop and the win chime play **every** game, not just the first.
- [ ] iPhone **silent switch** on: no sounds. Haptics still work.
- [ ] Android on **vibrate** or **Do Not Disturb**, media volume up: sounds still play (Android
      games follow media volume). Media volume all the way down: no sounds.
- [ ] Turn **Sound** off in the game: no sounds. Turn **Vibration** off: no taps. Quit and reopen:
      both switches are as you left them.
- [ ] iOS Settings › Sounds & Haptics › System Haptics off: no taps from the game.
- [ ] With music or a podcast playing, the game's sounds play over it without pausing it.

## 7. Layout

- [ ] On the smallest phone you have (iPhone SE size if possible), at default text size, everything
      fits on one screen without scrolling: header, cards, status, board, bottom bar.
- [ ] On a large phone or tablet, the board grows but stops at a comfortable size.
- [ ] The app stays in portrait when the phone is turned.
- [ ] Nothing sits under the notch, Dynamic Island or home indicator.

## 8. Icon and splash (real build only)

- [ ] The home-screen icon is the cracked X on the cream tile, on purple, and is recognisable at
      small sizes.
- [ ] Android: the icon looks right in round, squircle and square launcher shapes. With themed
      icons on (Android 13+), the tinted icon still shows the crack.
- [ ] Opening the app shows the tile on purple, then the game, with no white flash.

## 9. Maestro flows (real build, Mac with Xcode)

- [ ] `cd apps/mobile && maestro test .maestro/` passes all four flows.
- [ ] If `settings.yaml` fails only on iOS at the `checked:` steps, that's the known open question
      (Maestro may not read the switch state there). Report it rather than skipping it.

## Known gaps (not bugs)

- On the waiting player's card, the X/O picture is low contrast (about 1.9:1). The card's name and
  screen-reader label still identify the player; a design fix is pending.
- No Home screen yet; the app opens straight into the game.

## Recording a run

Note the device, OS version and date, then each failed step with what happened instead.
