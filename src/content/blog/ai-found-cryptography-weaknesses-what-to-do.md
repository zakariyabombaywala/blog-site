---
title: 'AI Models Found Weaknesses in Internet Cryptography: What It Means and What to Do'
description: 'OpenAI and Anthropic say their unreleased models turned up flaws in some cryptography. Here is what was disclosed, what officials say, and what to check now.'
metaTitle: 'AI Found Cryptography Weaknesses: What the Disclosure Means'
metaDescription: 'OpenAI and Anthropic say AI models found weaknesses in some internet cryptography. See what was disclosed, what NSA and CISA said, and what to do now.'
pubDate: 2026-12-06
category: ai
tags: [AI Safety, Cybersecurity, Encryption, Post-Quantum]
illustration: ai
coverHue: 250
coverAlt: 'AI illustration with a glowing neural network beside a padlock, for an article on AI models finding weaknesses in internet cryptography'
---

On December 5, OpenAI and Anthropic said that while testing unreleased models, researchers at each company separately found weaknesses in some of the cryptography that protects the internet. Both say the flaws are in the underlying mathematics, aren't an immediate public threat, and don't affect the new post-quantum standards from NIST. For most people nothing breaks today, but the announcement is a clear signal that the move to post-quantum encryption now has a firmer deadline.

## Key takeaways

- Two AI labs say their models found weaknesses in some widely used cryptography, and reported them to the US government.
- US agencies say these advances do not present an immediate and widespread threat to that cryptography.
- The labs haven't named the affected algorithms or published their methods, so nobody outside can yet say exactly what is weak.
- The practical response is the same one security teams were already being urged to make: inventory your cryptography and move to NIST's post-quantum standards.

## What was actually disclosed

The [joint statement from OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography) makes a handful of specific claims. Researchers at both companies, testing unreleased models, separately found weaknesses in some cryptography. The companies say the weaknesses are in the underlying mathematics and have existed all along, which is another way of saying the models didn't create them; they found them.

Both companies reported the findings promptly to the US government and have worked with it since, including on what to disclose and when. They say the findings are not an immediate public threat and don't touch NIST's post-quantum standards, whose math is different. They also say the weaknesses are unrelated to Anthropic's recent papers on lattice cryptography.

What the statement leaves out matters just as much. It doesn't name the algorithms. It doesn't say how serious the weaknesses are in numbers, such as how much a key's strength is reduced. And the companies say they are not publishing their methods or the exact timeline of the discoveries. That is a responsible-disclosure choice, but it means claims in the press about "RSA being broken" go well beyond what has been said. One security-industry summary of the agency advisory notes that no specific classical break of RSA-2048 or elliptic-curve cryptography has been publicly named.

## What the government said

The announcement came three days after a joint statement on December 2 from the Office of the National Cyber Director, the NSA and CISA. According to [CISA's published statement](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities), the latest frontier AI models from US companies have solved some previously unsolved mathematical problems, and some of that work affects the cryptographic systems used to secure communications and other digital infrastructure.

The agencies' assessment, made after consulting the companies, is that these advances "do not present an immediate and widespread threat" to that cryptography. They also say American AI companies have disclosed discoveries that affect the security of some cryptography in use. The statement points back to Executive Order 14412, signed in June, which aims to speed the transition to post-quantum readiness, and describes the response as a whole-of-government, whole-of-industry effort covering sectors such as communications, financial services, energy and healthcare.

Reports on the NSA's separate advisory say it told owners and operators of national security systems to accelerate their transition. The NSA's own page blocks automated access, so treat the details of that advisory as secondhand until you read it directly.

The same day, Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle put their names to a short joint statement supporting the US government's guidance to adopt the NIST post-quantum algorithms and accelerate migration.

## Why this is an AI story as much as a security one

The unusual part isn't that cryptography has weaknesses. Cryptographers have been finding and fixing them for decades. It's that models still in testing found them, at two companies, independently.

That changes the economics of attack and defense. If a model can surface a flaw in a mathematical construction, then defenders can use the same capability to find flaws first, and attackers with access to a similar model could try the same. The labs say they test their models' cryptographic abilities before release for exactly this reason: finding weaknesses early gives defenders time to act. They also say they have restricted access to these findings, tightened security around their most capable models, and are adding safeguards so their commercial and internal models don't help develop new attacks on widely used cryptography.

There's a real debate about whether that is the right call. Cryptographer Shafi Goldwasser, writing in Fortune on December 4, argued that slowing legitimate research doesn't stop adversaries from making similar discoveries on their own, and that discoveries like these should be welcomed rather than feared. She also disclosed that her company sells encryption products, so read her piece as an informed view rather than a neutral one.

One more detail from the research side: Anthropic's lattice papers, published on GitHub on or around November 30, are asymptotic results that its own README says are not practical against the parameter sets used in ML-KEM or ML-DSA. The README adds that the results were discovered by an internal research Claude model. Those papers are the separate story the joint statement says is unrelated to the new disclosure.

## What this means for you

If you're a regular user, there's no action to take today. Keep your browser, phone and operating system updated, because that is how better cryptography reaches you. Most major browsers already negotiate a hybrid post-quantum key exchange by default, as we explained in our guide to [post-quantum encryption for site owners](/technology/post-quantum-encryption-explained).

If you run a website, an app or an IT team, the picture is more concrete:

1. **Take an inventory.** List where your systems use public-key cryptography: TLS certificates, VPNs, SSH keys, code signing, email signing, database encryption, device identity, third-party APIs.
2. **Find what you can't change.** Embedded devices, old appliances and vendor-locked software are the slow part of any cryptographic migration. Flag them now.
3. **Build in agility.** Make algorithms configurable rather than hard-coded, so a future swap doesn't mean a rewrite. This is the "cryptographic agility" advice security agencies keep repeating.
4. **Ask vendors for dates.** Request written timelines for support of ML-KEM, ML-DSA and SLH-DSA, and for hybrid modes that combine classical and post-quantum algorithms.
5. **Prioritise long-lived secrets.** Data that must stay private for ten years or more, such as health, legal and financial records, is the most exposed to "harvest now, decrypt later" collection.

OpenAI and Anthropic say they are moving their own systems to post-quantum cryptography faster than planned, from several years out to the first half of 2027, with critical systems finishing earlier. That is a useful benchmark. If the companies building these models believe they can move that quickly, a mid-sized business with a clear inventory can at least set a date.

## Where the standards stand

NIST's [post-quantum cryptography project](https://csrc.nist.gov/projects/post-quantum-cryptography) lists three finalized standards, all released in August 2024: FIPS 203 (ML-KEM, for key establishment), FIPS 204 (ML-DSA, for signatures) and FIPS 205 (SLH-DSA, a hash-based signature scheme). NIST says ML-DSA, SLH-DSA and ML-KEM are expected to form the foundation for most deployments and that they "can and should be put into use now." Two more algorithms, HQC and Falcon, have been selected for further standardization but aren't finished.

NIST's timeline is also worth knowing. Under its transition plan, quantum-vulnerable algorithms are to be deprecated and ultimately removed from NIST standards by 2035, with high-risk systems moving much earlier. The December disclosures don't change those documents, but they do make a long runway harder to justify.

## What to watch next

Three things will tell you whether this is a footnote or a turning point:

- **Named algorithms.** Once the weaknesses are patched, expect advisories that say which constructions were affected and which software needs updating. That is when the practical work starts for most teams.
- **Independent review.** Cryptographers outside the two labs haven't been able to check the claims against published methods. Peer scrutiny will either confirm or narrow them.
- **Release policies.** How labs test and gate cryptographic capabilities before shipping a model may become a standard part of safety reviews. Our look at [what happens to your AI chats when a company fails](/ai/character-ai-bankruptcy-chat-privacy) shows how much of AI's trust story rests on security basics like these, and more of our coverage is on the [AI page](/ai).

## FAQ

### Is my online banking or HTTPS traffic broken?

Not according to the people with the most information. US agencies say the advances don't present an immediate and widespread threat to the cryptography involved, and nothing public shows a practical break of the standard algorithms behind HTTPS.

### Does this affect the new post-quantum algorithms?

The companies say it does not affect NIST's post-quantum standards, because those rely on different math. Their advice, and the government's, is to move to those standards faster, not to wait.

### Did the AI models "break" encryption?

No. The statement describes weaknesses found in the mathematics underneath some cryptography, reported to the government before any public disclosure. The labs haven't published methods, so the exact scope is still unknown.

_This article is for general information and isn't security or legal advice; talk to a qualified professional about your own systems._
