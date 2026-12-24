---
title: 'JPEG XL Now Works in Chrome and Firefox: How to Use It Safely'
description: 'Chrome 155 and Firefox 158 both decode JPEG XL by default. Here is what the format offers, where it still falls short, and how to ship it with a fallback.'
metaTitle: 'JPEG XL Browser Support: How to Use It With a Fallback'
metaDescription: 'JPEG XL browser support arrived in Chrome 155 and Firefox 158. See what changed, what Safari still lacks, and how to serve .jxl safely with picture.'
pubDate: 2026-12-09
category: web-development
tags: [Images, Performance, HTML, Browsers]
cover: ../../assets/blog/jpeg-xl-browser-support-how-to-use.jpg
coverAlt: 'A vintage Zenit-E film camera on an old world map beside three printed photos, representing image formats and photo quality on the web'
---

JPEG XL browser support is finally real: Chrome 155 and Firefox 158 now decode `.jxl` images by default, and Safari has handled the format in a limited way since version 17. You can start serving it today, but only inside a `<picture>` element with a JPEG, WebP or AVIF fallback, because support is not universal yet.

## What changed this autumn

For years JPEG XL was the image format that nearly shipped. Chrome removed its early experimental support, and developers were left with AVIF and WebP as the practical options. That changed in October 2026.

According to the [web.dev "New to the web platform in October" roundup](https://web.dev/blog/web-platform-10-2026), `image/jxl` is now enabled by default in Chrome 155 and Firefox 158, and Firefox also adds `image/jxl` to its default image `Accept` header. The same page notes that Edge doesn't support it, so don't assume every Chromium-based browser behaves the same way.

Chrome's own announcement, [Shipping JPEG XL in Chrome](https://developer.chrome.com/blog/jpeg-xl-in-chrome), says the browser uses `jxl-rs`, a decoder written in Rust. The Chrome team says it has not found memory safety bugs in the implementation's history, which was one of the concerns that slowed adoption earlier. It also says JPEG XL offers 30–50% better compression than JPEG, and recommends trying both AVIF and JPEG XL rather than treating one as a replacement for the other.

Two caveats matter for planning. These are decoding changes, so browsers can display `.jxl` files but you still need a separate encoder to create them. And the numbers above are the vendor's own claims, so measure your own images before you commit to a pipeline.

## What JPEG XL actually gives you

MDN's [image file type guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types) lists the features that set JPEG XL apart:

- Lossy and lossless compression
- Progressive decoding, so a rough version appears before the full file arrives
- High bit depths, wide color gamuts and HDR
- Transparency and animation
- Lossless transcoding of existing JPEG files, so the original JPEG can be reconstructed exactly
- A royalty-free format standardized as ISO/IEC 18181

The JPEG transcoding feature is the one most sites should care about. If you have thousands of existing JPEGs, you can repackage them into smaller `.jxl` files without a second round of lossy compression. Nothing about the picture changes, and you can get the original JPEG back. That is a much easier conversation with a content team than "we re-encoded everything and it looks slightly different."

For brand new lossy photos, the picture is less clear-cut. AVIF is already widely supported, and Chrome's team suggests testing both formats. JPEG XL tends to make the most sense for high-fidelity or near-lossless photography and for large images where progressive loading helps.

## Where support still falls short

MDN gives minimum versions of Chrome 155, Firefox 158 and Safari 17, and then adds a warning: support is not yet universal, so provide an alternative. Safari is the main gap. MDN says Safari doesn't support progressive download of JPEG XL, so it can only render the image once the whole file has arrived. That removes one of the format's best selling points on that browser.

The Edge situation is the other thing to watch. The web.dev roundup says Edge doesn't support the format, and MDN's detailed section gives no Edge version. Until that changes, a JPEG XL-only page would show broken images to a share of your visitors.

The practical rule is simple: never reference a `.jxl` file from a plain `<img>`. A browser that can't decode it will fail to render the image at all.

## How to serve JPEG XL with a fallback

The `<picture>` element lets the browser pick the first source it understands. MDN's own example follows this pattern:

```html
<picture>
  <source srcset="photo.jxl" type="image/jxl" />
  <source srcset="photo.webp" type="image/webp" />
  <img src="photo.jpg" width="1200" height="800" alt="Describe what the photo shows" />
</picture>
```

A few details make this work well in production:

1. **Keep the `type` attribute accurate.** The browser skips any `<source>` whose type it can't handle, which is what makes the fallback automatic.
2. **Put the format you prefer first.** Order matters, because the browser uses the first match.
3. **Always set `width` and `height` on the `<img>`.** This reserves space and prevents layout shift, which feeds directly into the Cumulative Layout Shift score covered in our [Core Web Vitals field guide](/web-development/core-web-vitals-field-guide).
4. **Add `loading="lazy"` below the fold,** but never to your main hero image, since that would hurt Largest Contentful Paint.

If you negotiate formats on the server using the `Accept` header instead of `<picture>`, remember that the header now includes `image/jxl` in Firefox. Make sure your CDN or cache varies its responses on `Accept`, or a shared cache could hand a `.jxl` file to a browser that can't read it.

## A sensible rollout plan

You don't have to rebuild your image pipeline to try this. A low-risk path looks like this:

1. **Pick a small, image-heavy section,** such as a photography gallery or a product listing page.
2. **Convert existing JPEGs losslessly** using the reference encoder from the libjxl project, and keep the originals as your fallback.
3. **Wrap the images in `<picture>`** as shown above, with JPEG XL first and your current format as the fallback.
4. **Compare real transfer sizes** in your browser's network panel and in field data, not just in a local test.
5. **Watch your Core Web Vitals.** Smaller files should help Largest Contentful Paint, but a format that decodes slowly on low-end phones could cancel the gain, so check on real devices.

If you build with a static site generator, check whether your image component can output JPEG XL. Some pipelines only emit AVIF and WebP, in which case you'd generate `.jxl` files at build time and reference them yourself. Our guide to [Astro islands](/web-development/astro-islands-in-practice) covers how Astro keeps client JavaScript small, and the same thinking applies here: do the heavy lifting at build time and ship less to the browser.

If you are also modernizing the rest of your front end, the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet) is a good companion for responsive image containers.

## FAQ

### Is JPEG XL better than AVIF?

Neither is a clear winner for every image. The Chrome team recommends trying both. JPEG XL is strongest for high-fidelity or lossless photos, progressive loading and recompressing existing JPEGs. AVIF has broader support today, so many sites will use both.

### Does Safari support JPEG XL?

MDN lists Safari 17 as the minimum version, but Safari doesn't support progressive download of JPEG XL, so images appear only after the full file downloads.

### Can I replace all my JPEGs with JPEG XL right now?

Not as the only source. Edge doesn't support it, per the web.dev roundup, so always provide a fallback inside `<picture>`.

### Do I need new tools to create JPEG XL files?

Yes. The browser changes are about decoding, so you need an encoder such as the libjxl command-line tools or an image library that supports the format.

## What to do next

Treat JPEG XL as a progressive enhancement. Pick one image-heavy page, convert a handful of JPEGs losslessly, wrap them in `<picture>` with a fallback, and compare real-world transfer sizes. If the savings hold up on your content, extend the approach site-wide. Support is current as of December 2026, but browser versions move quickly, so recheck MDN's compatibility data before you roll it out widely.

The same approach suits other recently supported browser features, such as [fetch streaming uploads](/web-development/fetch-streaming-uploads-browser-support): use them where they work and keep the older path for everyone else.
