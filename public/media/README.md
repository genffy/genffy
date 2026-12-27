# public/media

Static media for the Projects showcase (`src/data/projects.ts`), served as-is via Cloudflare Workers Static Assets, so keep it small:

- screenshots / photos (`media.type: 'image' | 'phone'` or `gallery`): WebP or AVIF, 50–300 KB each, named after the project id (e.g. `annhub.webp`).
- hover loop videos (`media.video` or `gallery` video): silent, 5–8 s, `muted playsinline loop`, ≤ 1.5 MB each:
  `ffmpeg -i raw.mov -t 6 -vf "scale='min(1280,iw)':-2,fps=24" -an -c:v libvpx-vp9 -crf 34 -b:v 0 demo.webm`
- anything longer belongs on Bilibili / YouTube and can be embedded via `gallery` (`type: 'embed'`) or inside a blog post.

Confidential or closed-source projects: only commit screenshots that are safe to publish (or use `media.type: 'blueprint'`). Everything here is public build output.

`pnpm check:media` enforces these budgets in CI.
