# 🎁 Her Birthday Website — How To Finish It

Everything already works with placeholder images and no music. Here's exactly how to make it *hers*.

## 1. Add your photos (2 minutes)

Open the folder `assets/images/`.

- Add up to **30 photos**, named exactly: `1.jpg`, `2.jpg`, `3.jpg` … `30.jpg`
- You don't need all 30 — any you skip will just keep showing the soft pink placeholder automatically. No errors, nothing breaks.
- `.jpg` is the default. If your photos are `.png` or `.webp`, open `script.js`, find this line near the top:
  ```js
  imageExt: 'jpg',
  ```
  and change it to `'png'` or `'webp'`.
- Best results: photos roughly portrait or square, under ~2MB each (resize/compress first so the site stays fast — [squoosh.app](https://squoosh.app) is a good free tool).

These 30 photos are reused automatically across the **Gallery**, **Timeline**, **Favorite Moments**, and **Polaroid Wall** sections — so you only manage one folder of numbered images for the whole site.

## 2. Add the music (1 minute)

Open the folder `assets/music/`.

- Add your song and name the file exactly: `song.mp3`
- That's it — it will autoplay when possible (browsers usually require one tap/click first, which the site already handles gracefully with a floating "tap for our song" hint).

## 3. Personalize the text (5–10 minutes)

Open `index.html` in any text editor and use **Find & Replace**:

| Find this placeholder | Replace with |
|---|---|
| `[Her Name]` | Her actual name |
| `[Your Name]` | Your name |
| `[Placeholder: ...]` paragraphs | Your real memories/words |
| `[Today's Date]` in the Letter section | The date |

Also open `script.js` near the top and edit:
```js
const CONFIG = {
  herName: '[Her Name]',
  yourName: '[Your Name]',
  relationshipStart: '2022-06-14T00:00:00', // <- set your real "together since" date/time
  photoCount: 30,
  imageExt: 'jpg',
};
```
This date powers the **live countdown** (days/hours/minutes/seconds together).

The **Timeline** (10 memories), **Favorite Moments** (8 cards), **Reasons I Love You** (100 cards), and **Quotes carousel** are all generated from arrays near the top/middle of `script.js` — just edit the text inside the quotes to make them personal.

## 4. Open it

Just double-click `index.html`. No install, no build step, no server needed.

When you're ready to send it to her, you can:
- Zip the whole `birthday-gift` folder and share it, or
- Upload it to a free host (Netlify, Vercel, GitHub Pages) for a real shareable link.

## File map
```
index.html      → all content/structure
style.css       → all design/animation
script.js       → all behavior + the CONFIG block above
assets/images/  → drop 1.jpg – 30.jpg here
assets/music/   → drop song.mp3 here
assets/fonts/   → optional, unused (fonts load from Google Fonts by default)
```

Happy birthday to her. 💗
