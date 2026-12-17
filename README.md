# 98Auto Sound Lab (ex.98auto.com)

Bike and car exhaust sounds, with A/B compare and ad slots. Runs separately from the main 98auto.com site.

Run every command below from inside the `exhaust-lab` folder.

```
npm install
npm run dev
```

Then open http://localhost:3098

## Add an exhaust

One exhaust = one folder. Its sound, image and details stay together, so they cannot get mixed up.

1. Run `npm run new` and answer the questions. It creates a correctly named folder.
2. Put the sound and the image in that folder:

```
public/exhausts/
  bikes/
    akrapovic-titanium-slip-on-yamaha-mt-07/
      info.json     details
      sound.mp3     the recording
      image.png     the exhaust photo
  cars/
    borla-atak-cat-back-ford-mustang-gt/
      info.json
      sound.mp3
      image.png
```

3. Run `npm run check`.

| File | Best format |
| --- | --- |
| `sound.mp3` | MP3, 5 to 15 seconds, under 2 MB. M4A and WAV also work |
| `image.png` | Transparent PNG or WebP, about 1200 x 700, under 500 KB. JPG works but shows its background |

Keep one sound and one image per folder. To replace one, delete the old file first.

### info.json

```json
{
  "brand": "Akrapovic",
  "name": "Akrapovic Titanium Slip-On",
  "recordedOn": "Yamaha MT-07",
  "tone": "Deep Bass",
  "price": "₹72,000 – ₹85,000 / $870 – $1,020",
  "soundLabel": "Cold start + rev",
  "order": 2
}
```

- `tone`: `Deep Bass`, `Loud / Track`, `Pop & Bangs` or `Street Legal`
- `price`, `soundLabel`, `order`: optional. Lower `order` shows first
- The folder name is the share link: `ex.98auto.com/sound/<folder-name>/`. Renaming it breaks links already shared
- Start a folder name with `_` to hide it

## Ad slots

Each ad is a folder in `public/ads/`: `slot-1`, `slot-2`, `slot-3`. Edit its `ad.json` and, if you like, add a square `image.png` logo.

```json
{
  "active": true,
  "title": "Advertiser name",
  "text": "One short line about them",
  "button": "Book now",
  "link": "https://example.com"
}
```

With `"active": false` the slot shows "Your brand here" and links to you. For more slots, copy a folder and name it `slot-4`.
The "Advertise" link is in `site.config.json`.

## What the checker catches

`npm run check` also runs before every build. These errors stop the build:

- the same sound file used in two exhausts
- two sounds or two images in one folder
- missing details, an unknown tone, or a typing mistake in a `.json` file
- an active ad without a title or a full link

It cannot tell whether a recording really belongs to that exhaust, so listen once after adding it.

A missing sound or image is only a note: the card shows "Sound coming soon" or a drawing.

In `npm run dev`, exhausts without a sound play a computer-made demo marked "Demo sound". The built site never plays these.

## Put it online

`npm run build` creates plain files in `out/`, which any host can serve.

On Vercel: create a new project from this repository, set **Root Directory** to `exhaust-lab`, add the domain `ex.98auto.com`, then create the DNS record Vercel shows.
