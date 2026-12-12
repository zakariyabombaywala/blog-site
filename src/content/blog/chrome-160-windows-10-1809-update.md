---
title: 'Chrome 160 Is the Last Update for Old Windows 10 Versions: Check Yours Before January 5'
description: 'Google will stop updating Chrome on Windows 10 builds older than 1809 after Chrome 160. Here is who is affected, how to check in 30 seconds, and what to do if you are.'
metaTitle: 'Chrome 160 Windows 10 1809: Is Your PC Affected?'
metaDescription: 'Chrome 160 is the last release for Windows 10 builds older than 1809. See how to check your version in 30 seconds and what to do if Chrome is about to stop updating.'
primaryKeyword: 'chrome 160 windows 10 1809'
pubDate: 2026-12-12
category: technology
tags: [Chrome, Windows 10, Browser Security, Software Updates]
cover: ../../assets/blog/chrome-160-windows-10-1809-update.jpg
coverAlt: 'A laptop glowing in a dark room at night, its browser window open on a page of photos, beside a white mug with city lights outside the window'
---

Chrome 160 windows 10 1809 is the line to remember: Google says Chrome 160 will be the final version to support Windows 10 releases older than version 1809 (build 17763). If your PC runs version 1809 or newer, including the common 22H2, nothing changes. If it runs an older build, Chrome will keep opening but will stop getting security updates after Chrome 160.

## What does the Chrome 160 and Windows 10 1809 cutoff mean?

In short: Windows 10 PCs on a version older than 1809 will stop getting Chrome updates after Chrome 160, scheduled for January 5, 2027. Chrome will still open and work, but without new security fixes. PCs on version 1809 or later, including 22H2, keep receiving updates as normal.

According to [Windows Latest](https://www.windowslatest.com/2026/12/07/chrome-quietly-checks-if-your-windows-10-pc-can-run-windows-11-and-google-will-now-stop-updating-it-on-versions-older-than-2018s-1809-starting-after-chrome-160/), which quotes Google's Chrome Enterprise release notes, "Chrome 160 will be the final version of Chrome to support Windows 10 versions older than version 1809 (build 17763)." [PiunikaWeb](https://piunikaweb.com/2026/12/07/chrome-160-last-update-windows-10-pre-1809/) reports the same wording and adds that Chrome 160 is scheduled for the stable channel on January 5, 2027.

Three details are worth separating from the headlines:

- **This is not the end of Chrome on Windows 10.** Windows 10 22H2, released in 2022 and the version most Windows 10 PCs run, is not affected.
- **Chrome won't stop launching.** Older installs keep working. They just stop receiving new versions, and with them the security fixes that browsers ship every few weeks.
- **The cutoff is old builds, not old hardware.** The affected releases are the early Windows 10 versions, roughly 1507 through 1803, which date from 2015 to 2018.

## How to check your Windows 10 version in 30 seconds

You don't need to understand build numbers. You just need one number.

1. Press the Windows key and R together.
2. Type `winver` and press Enter.
3. Read the line that starts with "Version", and note the OS Build underneath it.

The pass mark is simple. Version 1809 or later, which means build 17763 or higher, is safe from this particular cutoff. Version 1803, 1709, 1703, 1607 or 1507 is affected. If you see 21H2 or 22H2, you're fine.

You can also open Settings, go to System, then About, and read the Windows specifications section.

Here is how the common results line up, based on the cutoff in Google's release notes:

| Version you see                    | Chrome updates after Chrome 160?     |
| ---------------------------------- | ------------------------------------ |
| 1507, 1511, 1607, 1703, 1709, 1803 | No, these builds are older than 1809 |
| 1809 (build 17763) and later       | Yes, not affected by this cutoff     |
| 21H2 or 22H2                       | Yes, not affected by this cutoff     |

If you manage several PCs for a small business, the same rule applies to each one. The announcement appears in Google's Chrome Enterprise release notes, so anyone who administers a fleet should list the Windows version on every machine before January 5 rather than assuming the whole fleet is current.

## Who is most likely to be affected

Most people never see a problem here, because Windows Update normally moves home PCs forward. The people who might hit the cutoff are those whose machines have been left alone for years:

- An old family laptop or desktop kept for a few basic tasks
- A PC that stopped updating because of a failed update, low disk space or a setting that paused it
- A machine in a shop, clinic or office that someone set up once and never touched again
- A computer offline for long stretches, such as a spare machine used only occasionally

If you look after a relative's computer, it's worth ten seconds to run `winver` on it before the new year.

## What to do if your PC is on an older build

You have a few real options, ordered from least to most effort.

### Update Windows 10 to 22H2

This is the best fix when the PC is otherwise healthy. Microsoft's [enablement package page](https://support.microsoft.com/en-us/topic/kb5015684-featured-update-to-windows-10-version-22h2-by-using-an-enablement-package-09d43632-f438-47b5-985e-d6fd704eee61) explains that devices on version 1909 or earlier can't install the quick enablement package by hand. On those machines, 22H2 is bundled into the full feature update, so it takes longer than a normal update.

Open Settings, go to Update & Security, then Windows Update, and select Check for updates. Install everything it offers and restart when asked, repeating until no more updates appear. Back up your files first, because a jump across several versions is a big change.

### Move to a supported system

Windows 10 22H2 is itself near the end of its life. Windows Latest says it's supported through October 2027 under Microsoft's Extended Security Updates program. If the PC meets Windows 11's requirements, upgrading is the longer-term answer. If it doesn't, plan a replacement rather than patching an old build forever. Prices for new machines are moving too, as we covered in [what the 2027 memory shortage means for your next upgrade](/technology/memory-shortage-phone-laptop-prices-2027).

### Switch browsers as a stopgap

Another browser may keep updating on the same old Windows build for a while, but check that browser's own system requirements first. An updated browser on an unpatched operating system is better than an unpatched browser on an unpatched operating system, but it isn't a full fix. The operating system itself is the bigger risk.

## Why a browser update matters so much

Your browser is the part of your PC that touches the most untrusted content every day: web pages, ads, downloads and login forms. Browser makers fix serious flaws constantly. A copy of Chrome that stops updating slowly collects known, publicly documented holes.

That's the same logic behind keeping other software current, from your operating system to the cryptography your devices rely on. Our guide to [post-quantum encryption](/technology/post-quantum-encryption-explained) covers one example of how security foundations get replaced over time, and why staying on supported software keeps you on the right side of those changes.

## The Windows 11 eligibility check, explained

Windows Latest also reported that Chrome contains a startup check, called `IsWin11UpgradeEligible`, that records whether a Windows 10 PC could run Windows 11. According to that report, it looks at things like the processor, memory, TPM 2.0 and storage, and Secure Boot status.

The report says the result is only recorded as a usage metric, and failing it doesn't block Chrome. The analysis that Google may use the data for future end-of-life decisions is the author's inference, not something Google has announced. For now, the practical point is only this: this metric doesn't change whether your copy of Chrome updates.

## FAQ

### Does Chrome stop working on Windows 10 in January 2027?

No. Chrome keeps running on older Windows 10 builds. It just won't receive updates past version 160 on builds older than 1809.

### Is Windows 10 22H2 affected?

No. Per the reports on Google's release notes, 22H2 isn't affected, and Chrome should keep updating there.

### How do I check which Windows 10 version I have?

Press the Windows key and R, type `winver`, and press Enter. A build number of 17763 or higher means version 1809 or newer.

### Will Google drop Windows 10 22H2 later?

Google hasn't announced that. Windows Latest notes that a later decision is possible, so keep an eye on Chrome's release notes, especially as Windows 10's extended support period ends.

## Your next steps

1. Run `winver` on your own PC and on any older machine you look after.
2. If you're on 1809 or later, you're done for now.
3. If you're on an older build, back up your files and run Windows Update until it offers Windows 10 22H2.
4. Decide now whether the PC will move to Windows 11 or be replaced when Windows 10's own support ends.

If you build for the web, note that browser support windows change often, as in our look at [JPEG XL support in Chrome and Firefox](/web-development/jpeg-xl-browser-support-how-to-use). More practical explainers live in our [Technology section](/technology).
