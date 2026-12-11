# AZX Lanyard Configurator

Static site (no build step): `index.html`, `css/`, `js/`, `assets/`. Deployed on Vercel.

Run locally:

```bash
npx serve .
```

## Progress

- [x] Layout: live preview on the left, option steps on the right
- [x] Preview: flat lay, front/back, zoom
- [x] Step 1, Material (silkscreen, woven, dye-sub satin) with real fabric textures
- [x] Step 2, Width & length (3/8" to 1"; 32", 36", 40"): styled like the design: width cards and a length segmented control; the preview strap gets wider and hangs lower
- [x] Step 3, Colour & design: 17 colours + custom, second colour, 9 designs on dye-sub incl. your own image, styled like the design (design tiles, round swatches, upload drop zone); the preview draws them
- [x] Imprint (text + logo): styled like the design and fully working (print on, type, text/font/bold, logo upload, logo colours, imprint colour, size, spacing, layout; front and back separately)
- [x] Safety breakaway: 7 picture tiles styled like the design; all 7 work (drawn at the back of the neck); hovering a tile previews it
- [x] Fittings: picture tiles styled like the design; End finish (crimp at the strap end) and Slider or bead (just above the join) both work, with hover preview
- [x] Detachable buckle: 4 picture tiles styled like the design, with hover preview; all work (buckle drawn at the strap end, short strap piece below it down to the end finish and hook)
- [x] Hook & attachment: styled like the design (Type chips + picture tiles with hover preview); 7 types, all 45 hooks/clips drawn on the preview, hanging from the end finish. A buckle combo hides the separate detachable buckle on the preview.
- [x] Badge holder & add-ons: styled like the design (Type chips, picture tiles with hover preview, badge drop zone; desktop and mobile). 5 types, 19 add-ons drawn under the hook; the uploaded badge shows inside holders, passes and pouches; "choose a hook first" when there's no attachment.
- [ ] Quantity & quote: styled on desktop (versions, order summary, price box, proof and share buttons, quote form with error highlights). Still plain: the "request sent" notice and the mobile layout. The form runs in demo mode until quote.endpoint or quote.email is set in js/config.js.
- [ ] Worn view
- [ ] Quote form, share link, PDF proof

Options live in `js/config.js`; the preview drawing is in `js/render.js`.

## Deploying

Every push to `main` deploys to Vercel production through GitHub Actions (`.github/workflows/deploy.yml`), so it works even when the local network can't reach Vercel. It needs a `VERCEL_TOKEN` repo secret. A deploy can also be started by hand from the repo's Actions tab (Deploy to Vercel → Run workflow).
