# Habitu — digital loyalty SaaS prototype

Clickable front-end prototype (French UI). Its visual language follows the reference site; the brand, logo, copy, merchants and testimonials are original and fictional.

## Open it
- Double-click `index.html`, or serve the folder (any static server) and open `http://localhost:<port>/`.
- No build step and no dependencies. Fonts load from Google Fonts when online.

## Demo access
| Role | Where | Credentials |
|---|---|---|
| Merchant owner | `#/login` → dashboard | `demo@habitu.ma` / `demo1234` |
| Cashier | `#/login` → POS | `caisse@habitu.ma` / `caisse1234` |
| Super admin | `#/login` → admin | `admin@habitu.ma` / `admin1234` |
| POS PIN (any active staff) | `#/pos` | `1234` |
| Signup OTP | `#/signup` | `246810` |

The floating **Parcours démo** button on the site links every screen and can reset the demo data.

## Routes
`#/` site · `#/signup` · `#/login` · `#/app/<section>` dashboard · `#/pos` caisse · `#/c/<code>` customer card · `#/cartes` gallery · `#/admin/<section>` · `#/legal/<id>`

## Languages
The public pages (`#/`, `#/cartes`, legal pages) switch between **FR / AR / EN** from the nav (and from the mobile menu). Arabic switches the page to right-to-left with the Cairo font. Translations live in `js/i18n.js` (French text → English / Arabic); the choice is kept in `localStorage` (`habitu_lang`). The dashboard, POS and admin stay in French.

## Photos
Wallet-card photos are free-licence Unsplash photos, loaded from `images.unsplash.com` (internet needed; without it the card falls back to its brand colour). The photo for each trade is set in `PHOTOS` in `js/ui.js`. No image files from fidelix.ma are used.

## Contact button
The floating WhatsApp / Instagram / Email button opens the real apps once `CONFIG.brand.contact` in `js/config.js` is filled in (WhatsApp number in international format, Instagram handle, email). Left empty, the buttons only say the channel isn't configured.

## What is simulated (nothing external is connected)
Data lives in `localStorage` (key `habitu_proto_v1`). QR scanning, Apple/Google Wallet passes, emails/push, payments, NFC orders, OAuth sign-in, Google reviews and the "Habi" AI are all visual simulations and labelled as such in the UI. Habi's advice is computed locally from the demo data.

Business rules that are enforced (in `js/store.js`): every points change is a transaction, a ticket reference can't be credited twice, balances never go below zero, corrections need a reason, and refunds reverse points (minus any already spent).

Open the POS and a customer card in two tabs: points credited at the POS show up live on the card.
