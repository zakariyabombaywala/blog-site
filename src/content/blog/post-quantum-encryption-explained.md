---
title: 'Post-Quantum Encryption: What It Means for Your Site'
description: 'Post-quantum encryption already protects most browser traffic. Here is what changed, what is still unfinished, and what site owners should check now.'
metaTitle: 'Post-Quantum Encryption Explained: What It Means for Your Website'
metaDescription: 'Post-quantum encryption already protects most HTTPS traffic in Chrome, Firefox and Safari. What changed, what is still unfinished, and what to check on your site.'
primaryKeyword: 'post-quantum encryption'
pubDate: 2026-11-30
category: technology
tags: [Security, Encryption, Web Standards]
coverAlt: 'A laptop and phone kept in sync through the cloud, suggesting connected devices that rely on modern encryption'
---

Post-quantum encryption is no longer a research topic. If you use a current version of Chrome, Edge, Firefox or Safari, your browser probably already protects the keys it negotiates with HTTPS sites against a future quantum computer. The part that isn't finished yet is proving who a server is, and that's where the next few years of work sit.

## Key Takeaways

- Post-quantum _key agreement_ is already the default in major browsers. Post-quantum _certificates_ are not.
- The threat that justifies the rush is "harvest now, decrypt later": recording encrypted traffic today to read it once quantum computers can break current algorithms.
- For most site owners, the job is to confirm your CDN or server supports the hybrid key exchange and to keep software current. You rarely need to write cryptography code.

## What Post-Quantum Encryption Actually Changes

HTTPS does two separate jobs. First, the browser and server agree on a secret key. Second, the server proves its identity with a certificate. Today both jobs rely on RSA or elliptic-curve math, which a large enough quantum computer could break.

Post-quantum cryptography replaces that math with algorithms believed to resist quantum attacks. In August 2024, NIST [finalized its first three post-quantum standards](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards):

| Standard | Algorithm                        | Job                                          |
| -------- | -------------------------------- | -------------------------------------------- |
| FIPS 203 | ML-KEM (from CRYSTALS-Kyber)     | Key establishment, general encryption        |
| FIPS 204 | ML-DSA (from CRYSTALS-Dilithium) | Digital signatures                           |
| FIPS 205 | SLH-DSA (from SPHINCS+)          | Backup signature scheme using different math |

NIST's Dustin Moody said administrators should "start integrating them into their systems immediately," and that there's "no need to wait for future standards." NIST also notes that some experts predict a quantum computer capable of breaking today's encryption "within a decade", which is a prediction, not a date.

## Why "Harvest Now, Decrypt Later" Drives the Timeline

Nobody knows when a cryptographically relevant quantum computer will exist. Cloudflare's State of the post-quantum Internet in 2025 points out that the largest number a quantum computer has factored without shortcuts is 15, and that it doesn't offer a firm date for the day RSA-2048 falls. It does cite a June 2025 paper by Craig Gidney estimating that RSA-2048 could be broken with fewer than a million qubits, down from an earlier estimate of about 20 million.

The uncertainty matters less than it seems, because of one asymmetry. An attacker who records your encrypted traffic today can store it and decrypt it later. Anything that must stay confidential for years, such as health records, legal documents, business secrets or government communications, is exposed the moment the recording happens, not the moment the quantum computer arrives.

That's why key agreement got fixed first. A session key protected by a post-quantum algorithm can't be unlocked retroactively, even if the old math eventually falls.

## What's Already Live in Browsers

Browsers use a hybrid: the classical X25519 exchange combined with ML-KEM-768, known in TLS as X25519MLKEM768. If either half holds up, the session key stays safe. That hedge is deliberate, since ML-KEM is much newer than elliptic curves.

According to [Cloudflare's post-quantum support page](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/), as of November 2026 the hybrid is on by default in:

- Chrome and Edge 131 and later (Brave and Opera inherit it from Chromium 131)
- Firefox 132 and later on desktop, and 145 and later on Android
- Safari 26 and later, and system-wide in iOS 26 and macOS Tahoe 26
- Tor Browser 15.0 and later

Chromium's security quarterly updates record the same switch in Chrome 131, when the earlier Kyber-based version was replaced by the standardized ML-KEM. Cloudflare reported in October 2025 that more than half of human-initiated traffic to its network already used post-quantum key agreement, and it calls this "the new security baseline for the Web."

Server-side adoption lags. In the same Cloudflare report, 39% of the top 100,000 domains supported post-quantum key agreement in September 2025, up from 28% six months earlier. Connections from Cloudflare back to customer origin servers were far lower, at 3.7%. So the browser-to-CDN leg is mostly protected, while the CDN-to-origin leg often isn't.

## The Unfinished Part: Certificates

Authentication is harder because post-quantum signatures are big. Cloudflare estimates that switching to ML-DSA-44 would add roughly 15 kB to a TLS handshake, and a first visit can involve five signatures and two public keys. Extra bytes on every new connection hurt performance, which is the same trade-off you weigh when [tuning Core Web Vitals](/web-development/core-web-vitals-field-guide).

As of Cloudflare's support page, none of the major browsers verify ML-DSA signatures yet. Chrome says it isn't planning to add standard post-quantum X.509 certificates to its public root store. It's working instead on Merkle Tree Certificates in the IETF, an approach that Cloudflare says could replace most signatures with a proof under 800 bytes.

Cloudflare expected the first post-quantum certificates in 2026, but doesn't expect broad availability and browser trust before 2027. Forged certificates only matter once a quantum computer exists, so this leg is less urgent than key agreement, but the migration is slower and the deadlines are real.

## Deadlines that Apply to Organizations

Regulators have set dates. Cloudflare's summary lists NSA CNSA 2.0 at 2030 to 2033, the US federal government at 2035, Australia at 2030, the UK's NCSC at 2035, and the EU at 2030 and 2035 depending on the application. NIST published the final [NIST IR 8547, Transition to Post-Quantum Cryptography Standards](https://csrc.nist.gov/pubs/ir/8547/final) in October 2026. It describes how federal agencies will move away from quantum-vulnerable algorithms and supports Executive Order 14412 and OMB M-26-15.

If you sell to government or regulated industries, expect procurement questions about your migration plan well before those deadlines.

## What to Do Next

For a typical site, this is a short checklist rather than a project.

1. **Check your edge.** If you sit behind a CDN, look in its documentation for X25519MLKEM768 support. Cloudflare lists it as supported. If you run your own TLS terminator, update to a version of your TLS library with ML-KEM support.
2. **Check the origin leg.** Traffic between your CDN and your server is often still classical. Ask your hosting provider or update your reverse proxy.
3. **Keep software current.** Cloudflare's advice is that enabling post-quantum key agreement usually needs only a software update on both ends.
4. **Automate certificates.** Make sure issuance is automated and you can install more than one certificate, so you can adopt new types without a scramble. Static sites built with tools like [Astro](/web-development/astro-islands-in-practice) usually inherit all of this from their host.
5. **Make an inventory, but don't wait on it.** List where you use RSA or elliptic-curve cryptography: VPNs, APIs, signed tokens, backups. Cloudflare's guidance is to start the migration without letting the inventory delay it.

If you're building something that must stay secret for a decade, such as archived records, treat harvest-now-decrypt-later as a present risk and prioritize key agreement everywhere you control it.

More explainers on the tools and trends behind the web live in [the Technology section](/technology).

## FAQ

### Is My Browser Already Using Post-Quantum Encryption?

If it's a recent version of Chrome, Edge, Firefox or Safari, very likely yes for sites whose servers support it. Support depends on both ends, so older servers still negotiate classical keys.

### Does Post-Quantum Encryption Slow Down Websites?

The key exchange adds a small amount of data to the handshake, and Cloudflare treats it as the baseline for the web. The larger cost is expected from post-quantum signatures and certificates, which is why those are taking longer.

### Does Chrome Use Post-Quantum Cryptography?

Yes. Chrome and Edge 131 and later use the hybrid X25519MLKEM768 key exchange by default when the site's server supports it, according to Chromium's security updates and Cloudflare's support page. Certificates are still classical, so the identity check hasn't changed yet.

### Can Quantum Computers Break HTTPS Today?

No. The largest number factored by a quantum computer without shortcuts is 15, according to Cloudflare. The concern is future capability combined with traffic recorded now.
