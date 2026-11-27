# Guesswork demo site

A made-up website, Fernleaf Notes, for showing Guesswork on a real address. It shares no code with Guesswork: all it has is the one script line pasted into `snippet.html`.

It is a static site, served by GitHub Pages from `docs/`.

## Set it up

1. In the Guesswork dashboard, add a site with the website `<your-github-name>.github.io`.
2. Open Install, copy the script line, and paste it into `snippet.html`, replacing what is there.
3. Run `node build.mjs`, then commit and push. GitHub Pages serves `docs/` a minute later.

If the repository is not named `guesswork-demo`, change `base` in `site.config.json` to `/<repository name>` first.

## The pages

All addresses start with `https://<your-github-name>.github.io/guesswork-demo`.

- `/pricing` has `<div data-guesswork></div>`, a place marked by hand. The paywall shows there.
- `/article` has no marked place. Use "Place it on my site" in the dashboard to point at one.
- `/checkout?plan=pro-monthly` stands in for a checkout page and says which plan arrived. Add `&then=thanks-pro` to send the buyer to Pro's own page after paying.
- `/thanks` is the success page for the whole site.
- `/thanks-pro` is a success page of its own, for one checkout link.

## Checkout links

Paste one per price in the dashboard, under Products, Edit.

- Without Stripe: `https://<your-github-name>.github.io/guesswork-demo/checkout?plan=pro-monthly`
- With Stripe in test mode: a Payment Link per price, set to send people to `/guesswork-demo/thanks` on this site after payment.

Then set the success page: Products, Confirm purchases, `/guesswork-demo/thanks`.

## Try it locally

```
node build.mjs
node serve.mjs
```

Then open http://localhost:4200/guesswork-demo/. For a local run add a site with the website `localhost` and paste its line instead.

## Being a new visitor

A visitor keeps the paywall they first saw. To come back as someone new, clear this site's cookies and local storage, or open a private window.
