# Bingo Card Generator

Make a set of different printable bingo cards for numbers 1–75, numbers 1–90, or your own words. Print one or two cards per page and call the game on screen.

**[Try the live online demo](https://xnian.app/generators/bingo/?utm_source=github&utm_medium=referral&utm_campaign=bingo)**

## Run locally

Download this repository, extract it, and serve its directory with Python 3.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Keep all repository files together. The application is ready to use without a build step. A current browser is required. Camera and microphone tools require browser permission and a secure origin such as localhost or HTTPS. Video features depend on browser codec support and available memory.

## Source

- index.html contains the English interface.
- app.js contains the readable application logic and bundled dependencies.
- styles.css contains the responsive styling.

## Privacy

Files are processed on your device. The standalone tool contains no analytics or upload endpoint. Demo links open XNian Studio with GitHub referral parameters.

## How to make bingo cards

1. **Pick a bingo type.** Numbers 1–75 gives the familiar five by five cards with a B I N G O header. Numbers 1–90 gives British tickets with three rows of nine. Your words uses a list that you paste in.
2. **Set the number of cards and press Make cards.** Every card in a set is different. Choose whether a page holds one or two cards, whether the centre is a free space, and whether the numbers print large.
3. **Print and call the game.** Press Print or save as PDF. Then use the caller on the same page: each press of Draw next shows the next number large and keeps a record of every call.

## Frequently asked questions

### What is the difference between 1–75 and 1–90 bingo?

In 1–75 bingo each column has its own range of fifteen numbers and its own letter, and the centre square is usually free. In 1–90 bingo a ticket has three rows and nine columns, each row holds five numbers, and there is no free square. Both cards are made by the usual rules.

### Can every card in a set be different?

Yes. The page checks each new card against the ones already made and only keeps cards that differ. With number bingo the number of possible cards is astronomically large, so a set of 60 is easy to make unique.

### How many words do I need for word bingo?

Twenty-four different words with a free space, or twenty-five without. Each card takes a random selection and a random order, so the cards come out different.

### Can the caller repeat a number?

No. A game shuffles all numbers once and then draws them one by one without putting them back. When the last number is drawn, the caller says so, and New game starts with a fresh order.

### Does the caller speak the numbers out loud?

If your browser has a voice, switch on Speak the calls and each number is read out as it is drawn. You can also use the page without sound and read the large number yourself.

## License

MIT © 2026 MZCretin. See [LICENSE](LICENSE).
