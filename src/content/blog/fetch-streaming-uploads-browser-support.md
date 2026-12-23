---
title: 'Fetch Streaming Uploads Now Work in Chrome, Firefox and Safari: How to Use Them'
description: 'Firefox 162 and Safari 27.3 have joined Chrome, so you can send a ReadableStream as a fetch request body. Here is the code, the rules that trip people up, and a safe fallback.'
metaTitle: 'Fetch Streaming Uploads: Browser Support and How to Use'
metaDescription: 'Fetch streaming uploads now work in Chrome, Firefox 162 and Safari 27.3. See the code, the duplex rule, HTTP/2 limits and a safe fallback.'
primaryKeyword: 'fetch streaming uploads'
pubDate: 2026-12-17
category: web-development
tags: [Fetch API, JavaScript, Browser Support, Streams]
cover: ../../assets/blog/fetch-streaming-uploads-browser-support.jpg
coverAlt: 'Rows of server racks seen through mesh doors, with orange and teal network cables and green status lights, representing data streaming to a server'
---

Fetch streaming uploads let you pass a `ReadableStream` as the `body` of a `fetch()` call, so the browser sends data as your code produces it instead of waiting for the whole payload. As of December 2026, that works in Chrome and other Chromium browsers, Firefox 162 and Safari 27.3. You must set `duplex: "half"`, and the connection has to be HTTP/2 or HTTP/3.

For years this was a Chromium-only feature, which made it hard to rely on. That changed in the space of a week: Firefox 162 shipped on December 8 and Safari 27.3 followed on December 14. This guide shows the code, the rules that cause most failures, and how to ship it without breaking anyone on an older browser.

## Key Takeaways

- Pass a `ReadableStream` as `body` and add `duplex: "half"`. Without that option, the request is rejected.
- The feature needs HTTPS on HTTP/2 or HTTP/3. Over HTTP/1.1 the fetch fails.
- Streaming requests always trigger a CORS preflight, and most redirects are not followed.
- It's best for large or generated uploads, not small JSON posts.
- Feature-detect it and keep a buffered fallback for older browsers.

## Do all browsers support fetch streaming uploads in 2026?

Yes, as long as users are on current versions. Chrome and other Chromium browsers have supported streaming request bodies since version 105. Firefox turned it on by default in version 162. Safari added it in 27.3. Older Firefox and Safari releases still lack it, so keep a fallback.

Here is where each engine stands, with the source for each:

| Browser      | First version with fetch streaming uploads | Source                                                                                                    |
| ------------ | ------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Chrome, Edge | 105 (Chromium)                             | [Chrome for Developers](https://developer.chrome.com/docs/capabilities/web-apis/fetch-streaming-requests) |
| Firefox      | 162 (stable on December 8, 2026)           | [MDN, Firefox 162 release notes](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/162)   |
| Safari, iOS  | 27.3 (December 14, 2026)                   | [WebKit Features for Safari 27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)         |

Plenty of older references still say Firefox and Safari don't support it. Those pages were accurate when they were written and are now out of date, so check the release notes above rather than a compatibility table that hasn't been refreshed. Some developers also reported errors in Safari earlier in 2026, before 27.3 was released, so test the exact Safari version you care about.

## What a streaming upload actually is

Normally you hand `fetch()` a string, a `Blob`, `FormData` or an `ArrayBuffer`. The browser needs all of it up front, so a large file or a generated export has to sit in memory first.

With a stream, the browser pulls chunks from your `ReadableStream` and sends them as they arrive. The server can start working on the first chunk while the last one is still being produced. That's useful in three situations:

- **Large files you transform on the way out.** Compressing or encrypting a file as it uploads avoids holding a second copy in memory.
- **Generated data.** Exporting a big table, a log or a recording as it's created, instead of building one giant string.
- **Long-running sources.** Anything where the full size isn't known when the request starts.

For small JSON payloads, a plain string body is simpler and just as fast. Streaming adds moving parts, so use it where buffering is the actual problem.

## How to use fetch streaming uploads

The minimum is a `ReadableStream`, a `POST` or `PUT`, and the `duplex` option:

```js
const encoder = new TextEncoder();
let count = 0;

const stream = new ReadableStream({
  pull(controller) {
    if (count === 1000) {
      controller.close();
      return;
    }
    controller.enqueue(encoder.encode(`row ${count++}\n`));
  },
});

const response = await fetch('/upload', {
  method: 'POST',
  body: stream,
  duplex: 'half',
});
```

The stream must produce bytes (`Uint8Array` chunks), which is why the text goes through `TextEncoder`. If you pass strings, the request fails.

A more realistic case is the one in the WebKit release notes: pipe a file through a compression stream while it uploads.

```js
await fetch('/upload', {
  method: 'POST',
  body: file.stream().pipeThrough(new CompressionStream('gzip')),
  duplex: 'half',
});
```

Your server then has to know the body is gzip-compressed and decompress it. Browsers won't add that contract for you, so agree on a header or an endpoint convention.

## Why duplex: "half" is required

The `duplex` option exists because the Fetch standard left room for a future mode where the browser could read the response while it's still sending the request. No browser supports that today. Chrome's documentation says that in browsers the response never becomes available until the request body has been fully sent.

So `"half"` is the only accepted value, and it's mandatory for stream bodies. Forgetting it is the most common error. It means the promise from `fetch()` resolves only after your stream has closed and the upload has finished, so don't wait on the response to decide when to close the stream.

## The rules that make uploads fail

Most "it doesn't work" reports come from the environment, not your code. Check these first:

1. **HTTP version.** Streaming uploads need HTTP/2 or HTTP/3. Firefox's release notes say so directly, and Chrome rejects the fetch on an HTTP/1.x connection. A local dev server on HTTP/1.1 will fail even though production works.
2. **HTTPS only.** Chrome's guide notes the feature works only over HTTPS.
3. **Preflight on every request.** Streaming requests always trigger a CORS preflight, and `no-cors` mode isn't allowed. Your API needs to answer the `OPTIONS` request correctly.
4. **Redirects.** Chrome documents that a redirect other than 303 makes the fetch reject, because the body can't be replayed. Send uploads straight to their final URL.
5. **Buffering middleboxes.** A proxy, CDN or load balancer that buffers request bodies cancels the benefit. The data still arrives, but your server won't see it incrementally.

The last point is the quiet one. If your upload "works" but memory use and start time don't improve, look at what sits between the browser and your app.

## Feature detection and a safe fallback

Don't sniff user agents. Chrome's documentation includes a small test that checks whether the browser reads the `duplex` option and doesn't turn the stream into a string:

```js
const supportsRequestStreams = (() => {
  let duplexAccessed = false;

  const hasContentType = new Request('http://localhost', {
    body: new ReadableStream(),
    method: 'POST',
    get duplex() {
      duplexAccessed = true;
      return 'half';
    },
  }).headers.has('Content-Type');

  return duplexAccessed && !hasContentType;
})();
```

Then branch on it. When streaming isn't available, collect the stream into a `Blob` and send that, which costs memory but works everywhere:

```js
async function upload(url, stream) {
  if (supportsRequestStreams) {
    return fetch(url, { method: 'POST', body: stream, duplex: 'half' });
  }
  const blob = await new Response(stream).blob();
  return fetch(url, { method: 'POST', body: blob });
}
```

This is the same progressive enhancement approach as other recent platform features, such as [CSS scroll-driven animations](/web-development/css-scroll-driven-animations-baseline) and [JPEG XL images](/web-development/jpeg-xl-browser-support-how-to-use): use the new capability where it exists and keep a working path everywhere else. Feature detection only proves the browser accepts the option, so still test a real upload in each browser you target.

## What streaming uploads can't do

Two expectations catch people out.

**Progress bars.** It's tempting to count chunks as the browser reads them and call that upload progress. That number measures how fast the browser pulled data from your stream, not how much reached the server, so it can run ahead of reality. Fetch has no upload progress event. If you need an accurate bar, `XMLHttpRequest` with `xhr.upload.onprogress` is still the dependable option.

**Two-way streaming.** `duplex: "half"` doesn't turn fetch into a chat channel. If you need the server to reply while you're still sending, use WebSockets, WebTransport or a pair of requests.

## Where this fits in your performance work

Streaming doesn't make bytes travel faster. What it changes is when work starts and how much memory you hold. If a large upload previously blocked on assembling a payload, streaming can bring the first byte forward and cut peak memory in the tab. It won't fix a slow connection, and it won't improve the metrics in our [Core Web Vitals field guide](/web-development/core-web-vitals-field-guide) unless uploads are blocking interaction on your pages. Measure before and after instead of assuming a win.

## A rollout checklist

1. Confirm production serves HTTP/2 or HTTP/3 from the browser to the app, with no buffering proxy in between.
2. Make sure your API handles the CORS preflight for the upload endpoint.
3. Add feature detection and the `Blob` fallback.
4. Send the upload directly to its final URL, with no redirects.
5. Test in current Chrome, Firefox 162 or later and Safari 27.3 or later, including on iOS.
6. Keep `XMLHttpRequest` for flows that need an accurate progress bar.

## FAQ

### Does fetch support streaming request bodies?

Yes. You can pass a `ReadableStream` as the body of `fetch()` or a `Request` and set `duplex: "half"`. Chrome has supported it since version 105, Firefox since 162 and Safari since 27.3.

### Why do I get an error about duplex when streaming a body?

Stream bodies require the `duplex: "half"` option. Without it, browsers and runtimes such as Node reject the request. Add the option to the fetch call or to the `Request` constructor.

### Does streaming an upload work over HTTP/1.1?

No. Browsers require HTTP/2 or HTTP/3 for streaming request bodies, and Chrome only supports it over HTTPS. If your local server speaks HTTP/1.1, the request fails even though the same code works in production.

### Can I show upload progress with a fetch stream?

Not accurately. Counting chunks read from the stream measures what the browser consumed, not what the server received. Use `XMLHttpRequest` and its `upload.onprogress` event when you need a reliable progress bar.

## Next steps

Pick one upload in your app that's big enough to hurt, such as an export, a video or a log bundle, and put it behind the feature-detected stream path first. Leave everything else on plain bodies. For more on shipping new browser features without breaking older ones, see our [web development guides](/web-development).
