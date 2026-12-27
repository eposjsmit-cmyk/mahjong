# Mahjong

A mahjong matching game for phones, with levels. Tap two tiles that are the
same to clear the pile. It works without internet once it has been opened once.

- Endless levels on a map with six places, bigger piles as you go.
- Quick pairs build a combo; levels pay stars, coins, chests and a daily gift.
- Hints, undo, and a free shuffle whenever there are no pairs left, so nobody
  gets stuck. No adverts, no purchases, no lives.
- English and Afrikaans, in Settings. Progress is kept on the phone only.

## Try it

    node dev/server.mjs     # then open http://localhost:8791
    node dev/test.js        # checks the levels, texts and offline file list

## Put it on a phone

The files need to be on an https address (for example GitHub Pages). Open the
address on the phone, then add it to the home screen: on Android from the
Chrome menu, on an iPhone from Share in Safari.

After changing any file, raise `VERSION` in `sw.js`, or phones keep the old copy.

## Files

| File | What it does |
| --- | --- |
| `levels.js` | Shapes, dealing boards that can always be cleared, scoring |
| `game.js` | Saving, map, playing, reward panels |
| `effects.js` | Sounds, confetti, count-ups |
| `tiles.js`, `scenes.js` | The drawings |
| `text.js` | All words, in both languages |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installing and offline play |
