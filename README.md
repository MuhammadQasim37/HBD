# December 25 Birthday Celebration

A luminous, mobile-first birthday gift website built with **Next.js 15 (App Router), TypeScript (strict) and Tailwind CSS**.

The person opens a gift, weaves a crown constellation of 7 memory stars, unties a velvet box, breaks a wax seal to read a typewriter letter, flips "why you are special" cards, blows out candles (touch or real microphone breath) and releases silk lanterns into a starfield.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run typecheck
npm run lint
npm run build && npm start
```

## Make it theirs (no code needed)

1. Open the site and tap **Personalize**.
2. Enter their name, your signature, a photo, the letter, the six "special" reasons and the 7 star memories.
3. Tap **Save & Apply**, then **Copy Link**.
4. Deploy the site (below) and send them that link. The link carries all your text in the `#data=...` part, so nothing is stored on a server. Whoever opens it sees only the gift, without the editing buttons.

Prefer to change the defaults in code? Edit `lib/defaults.ts`.

## Deploy

The easiest option is **Vercel**: push this folder to GitHub, import it at vercel.com and press Deploy. The project needs a Node host (not a plain static host) because of the optional `/api/wishes` route.

## Automation: collect lantern wishes in Google Sheets

Every lantern wish is posted to `/api/wishes`, which forwards it to a webhook of your choice.

1. In **n8n** add a *Webhook* node (method POST), or in **Make.com** add a *Custom webhook*.
2. Add a *Google Sheets → Append Row* step and map the fields below.
3. Copy `.env.example` to `.env.local` and paste the webhook URL:

```
WISH_WEBHOOK_URL=https://your-n8n-host/webhook/birthday-wishes
```

The webhook receives:

```json
{
  "wish": "Health and joy forever",
  "recipient": "My Brightest Star",
  "sentAt": "2026-12-25T08:30:00.000Z",
  "source": "birthday-celebration"
}
```

If `WISH_WEBHOOK_URL` is empty the wish still floats up on screen and nothing is stored.

## Project structure

```
app/
  layout.tsx            fonts, metadata, viewport, provider
  page.tsx              server component that lays out the sections
  globals.css           Tailwind layers + custom effects
  api/wishes/route.ts   validates a wish and forwards it to your webhook
components/
  celebration-provider  shared state: content, sound, effects, toast
  app-shell             canvas, gift intro, header, dock, studio
  hero-section          headline + live countdown to December 25
  constellation-section 7-star crown (tap, swipe or keyboard)
  keepsake-box-section  velvet box, locket, wax seal, typewriter letter
  reasons-section       flip cards
  cake-section          candles, touch and microphone blow-out
  lantern-section       wish form
  studio-drawer         Personalize & Share
lib/
  defaults.ts           default text and limits
  state-codec.ts        validate + encode/decode the share link
  audio.ts              Web Audio harp, chimes, music box
  observatory.ts        canvas starfield, fireworks, lanterns
```

## Notes

- Fonts (Cinzel, Cormorant Garamond, Plus Jakarta Sans) are bundled through `@fontsource-variable`, so there is no Google Fonts request at build or run time.
- Share-link content is treated as untrusted: every field is type-checked and length-limited, and photos must be `https://` or an uploaded image.
- Uploaded photos are shrunk to 256px so the link stays a reasonable length.
- Microphone blowing needs HTTPS (or localhost) and the visitor's permission; tapping the flames always works.
- Motion respects the device's "reduce motion" setting.
