---
title: 'Is It Safe to Connect Your Bank Account to Claude or ChatGPT? What They Can See and How to Disconnect'
description: 'Claude and ChatGPT can now read your bank transactions through Plaid. Here is what each one sees, what the real privacy trade-offs are, and the exact steps to unlink and clean up.'
metaTitle: 'Is It Safe to Connect Your Bank Account to Claude? What It Sees'
metaDescription: 'Claude can read your bank data through Plaid but cannot move money. The real risk is privacy: what it sees, what stays after you unlink, and how to disconnect.'
primaryKeyword: 'is it safe to connect your bank account to claude'
pubDate: 2026-12-10
category: ai
tags: [AI Privacy, Claude, ChatGPT, Personal Finance]
cover: ../../assets/blog/is-it-safe-to-connect-your-bank-account-to-claude.jpg
coverAlt: 'A smartphone lying on a dark wooden table showing a bank text message about unusual account activity, illustrating the security stakes of linking bank accounts to an AI assistant'
---

Is it safe to connect your bank account to Claude? Anthropic's design is cautious: access is read-only, you sign in through Plaid so Claude never gets your bank password, and Claude can't move your money. The remaining risk is privacy, not theft. Claude can read up to two years of your transactions, and some of that data can stay in your chat history.

## Key takeaways

- As of December 2026, both Claude (Personal Finance, beta) and ChatGPT (Finances) can link US bank accounts through Plaid, and both say they can only read data, not move money.
- The bigger risk is exposure of sensitive spending history, through old chats, saved artifacts and shared links, rather than someone draining your account.
- Unlinking a bank stops new data flowing, but it does not delete past conversations. You have to clear those yourself.
- If you're unsure, link one account first, or paste a statement into a chat instead of granting ongoing access.

## Is it safe to connect your bank account to Claude?

Based on Anthropic's own documentation, the connection is built so Claude can look but not touch. Claude doesn't receive your bank login, because you authenticate in Plaid's window. Anthropic's [Personal Finance help article](https://support.claude.com/en/articles/18185620-use-personal-finance-in-claude) states that "Personal Finance can only read your accounts," and that it can't move, manage or invest your money.

That answers the fraud question. It doesn't answer the privacy question, which is what the rest of this guide covers. Nothing here is an independent security audit: the safety claims come from Anthropic and OpenAI, and you are trusting those companies, plus Plaid, with a detailed picture of your finances.

## What Claude's Personal Finance can see

Anthropic [announced Personal Finance in Claude](https://claude.com/blog/introducing-personal-finance-in-claude) on November 5, 2026 as a beta for Pro, Max and Ultra subscribers in the US. The help article lists what Claude can read for the accounts you choose to share:

- Bank name, account name and type, last four digits, balances and credit limits
- Up to 24 months of transactions
- Card and loan details such as rates, payment dates and overdue status
- Investment transactions and holdings

Account numbers are generally cut down to the last four digits, though the help article notes a full number could still show up inside an account nickname or a transaction description. You can link up to 16 banks, and only US banks are supported. It's not available on Free, Team or Enterprise plans.

## What ChatGPT's Finances feature can see

OpenAI launched its version in May 2026 as a Pro preview, and its [Finances in ChatGPT help page](https://help.openai.com/en/articles/20001222-finances-in-chatgpt) now lists it as available to US users on Free, Go, Plus and Pro plans. Bank accounts connect through Plaid, and credit reports connect separately through Experian. The page says ChatGPT "cannot take financial actions for you," meaning no moving money, paying bills, making trades or changing account settings.

OpenAI also adds a feature Claude's help article doesn't describe in the same way: saved "financial memories." ChatGPT can keep key details from your finance chats, and you can view or delete them from the Finances page. Temporary chats don't access connected accounts or create memories.

## Claude vs ChatGPT: how the privacy controls compare

|                                 | Claude Personal Finance                                                                  | ChatGPT Finances                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Bank connection                 | Plaid                                                                                    | Plaid (credit via Experian)                                                |
| Can move money                  | No, read-only                                                                            | No                                                                         |
| Plans (US only, as of Dec 2026) | Pro, Max, Ultra                                                                          | Free, Go, Plus, Pro                                                        |
| Training on finance chats       | Not for chats in the Personal Finance hub; chats outside it follow your privacy settings | Follows your standard training setting in Data controls                    |
| Data after you disconnect       | Stops new access; past chats, artifacts and shared links stay until you delete them      | Synced data deleted within 30 days; past chats and financial memories stay |
| Unlink granularity              | Per bank login, not per account                                                          | Disconnect from Settings, Apps, Finances                                   |

The practical difference: Claude's hub conversations are explicitly excluded from training, while ChatGPT's finance chats follow whatever training setting you already have. If you've opted out of training in ChatGPT's Data controls, that covers both. Check it before you connect.

## The real risks to weigh

**Transactions reveal more than totals.** Two years of merchant names can show medical providers, subscriptions, religious giving and relationships. That is sensitive even if nobody ever touches your money.

**Chats and artifacts outlive the connection.** Anthropic's help article says unlinking doesn't delete what Claude already said in chats, artifacts or shared links, and that artifacts from these chats may contain bank data. A shared chat link can show account figures to anyone who has it.

**Defaults may be broader than you expect.** One analysis, from The Neuron (November 2026), reports that linked accounts can be read during any Claude conversation, not only in the Personal Finance hub, without asking each time. Anthropic's help article says Claude asks before linking or unlinking a bank in a chat, and says chats that used linked accounts aren't saved to memory. If this matters to you, review the Plaid connector permissions in your settings rather than assuming.

**Answers can be wrong.** Both companies warn that the AI can make mistakes. Anthropic says balances can be a day or two old and that Claude isn't designed to give investment advice. OpenAI says ChatGPT is not a fiduciary, tax preparer or registered investment adviser.

## How to connect more safely

1. **Start with one account.** Link a single bank, ideally one you use for everyday spending rather than savings or investments.
2. **Compare the numbers.** Ask Claude which transactions are behind a figure, then check it against your bank app before you trust a budget.
3. **Turn off training if you're uneasy.** Review your privacy and data-control settings first, since chats outside Claude's hub follow them.
4. **Skip live access if you only need a one-off.** Downloading a CSV or statement and pasting in the part you need gives you analysis without an ongoing link.
5. **Don't share finance chats.** Avoid public links and published artifacts that contain account figures.
6. **Use a strong, unique password and two-factor sign-in** on your Claude or ChatGPT account, since it now sits in front of financial data.

## How to disconnect and clean up

**In Claude:** open Manage linked accounts and unlink the bank. This removes every account under that login, because you can't unlink a single account. You can also revoke access directly at my.plaid.com. Then delete old finance chats and any saved artifacts or shared links yourself. Note that unlinking your last bank resets the Personal Finance dashboard, including widgets and budgets, and Anthropic says that can't be undone.

**In ChatGPT:** disconnect from Settings, then Apps, then Finances, or from the Finances home page. OpenAI says synced account data is deleted from its systems within 30 days, and data tied to the connection is deleted from Plaid within 30 days. Delete financial memories on the Finances page and remove past conversations separately.

If you're already thinking about what happens to your chats more generally, our look at [what happens to your AI chats when a company goes bankrupt](/ai/character-ai-bankruptcy-chat-privacy) covers why deleting data you no longer need is the most reliable protection. For another example of AI and security overlapping, see [how AI models found weaknesses in internet cryptography](/ai/ai-found-cryptography-weaknesses-what-to-do), and browse more in our [AI section](/ai).

## FAQ

### Can Claude move money or pay bills from my account?

No. Anthropic says Personal Finance is read-only and can't move, manage or invest your money.

### Does Claude train on my bank data?

Anthropic says conversations in the Personal Finance hub aren't used to train its models. For anything you share outside the hub, your normal privacy settings apply, so check them.

### Does unlinking my bank delete my data?

Not entirely. Unlinking stops Claude from reading new data, but past chats, artifacts and shared links remain until you delete them. Deleting your Claude account unlinks your banks automatically.

### Is this available outside the US?

Not yet. Both Claude's Personal Finance beta and ChatGPT's Finances are limited to US users and US institutions as of December 2026.

_This article is educational, not financial or legal advice. Feature details are based on Anthropic's and OpenAI's help pages as of December 2026 and may change._
