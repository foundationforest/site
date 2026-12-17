# Privacy notice

Last updated 16 December 2026.

> **Forest is open as a test network.** This box comes off at the real launch.
>
> - **Open now:** the free face check. Nothing is for sale: the ID check and credit packs come at the real launch.
> - **Offers marked as tests are made up by us,** so there is something to find, and so are the test people behind them. One may write to you once, or leave you one review marked "(test)". Do not pay anyone for a test offer.
> - **Before the real launch we delete what the test made:** every face kept by Didit, our check provider, our own records of each check, and everything posted, sent or listed on our services. The signature your check gives you, your posts, your messages and your credits do not carry over, and you take the face check again then. Your seed, the secret on your device, stays yours.
> - **The rest of this page describes Forest at the real launch.** Where it says something lasts, or promises notice before a change, the test is the exception: it can change or end at any time.

## Who we are

Forest is run by Open Forest Foundation Community Interest Company ("Open Forest Foundation", "we"), a not-for-profit company registered in England and Wales, number 17604209, registered office 128 City Road, London EC1V 2NX. We are registered with the UK's data regulator, the ICO, under ZC321432. For everything in this notice we are the controller: the one who decides why and how the data is used.

Write to support@forest.foundation about anything here.

This notice covers the Forest app (app.forest.foundation), the site (forest.foundation) and the services we run: the verifier, the host, the index, the morning emails and the connector for AI apps. Forest's code is open, so anyone can run their own copy of these. Someone else's copy follows their notice, not this one.

## The short version

- **Your seed stays with you.** The secret all your keys come from lives on your device, behind your passkey. We never receive it, so we cannot tell which profiles are yours.
- **There are no accounts.** We keep no name, email or password for you. Stripe keeps an email if you pay, and we keep yours if you write to us or turn on morning emails.
- **A check gives you a signature.** It is a note our verifier signs and your device keeps. With it, a profile can show that it belongs to a checked person without saying who.
- **Your face is the one sensitive thing kept.** Didit, our check provider, keeps a template of your face (numbers, no photo) for up to five years, so nobody is counted twice. You can delete it.
- **What you post is public. Messages are locked.** Our host stores your messages and cannot read them.
- **Never:** we do not sell data, use it for ads, or use it to train AI.

## The face check and the ID check

A check is your choice. Without one you can still read everything on Forest, but our index counts only checked profiles. Both checks scan your face, so each starts only after you tick "I am 18 or older and I agree".

| | Face check, free | ID check, $5 |
| --- | --- | --- |
| What you give | A selfie and a short video, taken live | The same, plus photos of a government ID |
| What Didit does | Checks that you are a live person, compares your face with the faces it keeps, and estimates your age | Also reads the ID and matches your face to its photo. On the strong way, your government's register, an identity app you sign in with, or a digital ID in your phone's wallet confirms your name and birth date |
| What Didit keeps after you pass | The photos and video for an hour. Then only a template of your face: numbers, no photo, no name | Everything for an hour. Then the face template, and your name, birth date and ID's country for about a day |
| A check that does not pass | Deleted when your app asks for the result, and a day after it began at the latest | The same |
| What our verifier does | Reads your selfie once, makes 128 numbers from it with an open face model, and signs them into your signature | Also signs what Didit read on your ID into your signature |
| What our verifier keeps | Your number (below), each signature it signed and a one-way hash of what the check saw, how many tries you used, and which template at Didit is yours. No face and no name | The same, plus the scrambled copies (below) and a one-way hash of the payment for 30 days |
| What only you keep | The 128 numbers, beside your signature | What was read from your ID, beside your signature |
| Why the law lets us | Your explicit consent | Your explicit consent. For the scrambled copies, our legitimate interest in counting each person once |

- **Your number.** Your device makes a number from your seed for our verifier, and sends it with each request. It is not a secret. Someone who learns it cannot see who you are or make any proof, but can delete your face. Your signatures keep working if they do.
- **Age.** Forest is for people 18 and older. The ID check refuses anyone whose ID says under 18. A camera can be a year or two off, so the face check refuses a face that looks clearly under 18: one Didit estimates to be under 16. The estimate is not kept. If the ID check shows that a face we hold belongs to someone under 18, that face and our copy of its signature are deleted within minutes; a signature already on a device cannot be taken back. If we learn it any other way, we delete them when we learn.
- **Counted once.** After an ID check our verifier keeps scrambled copies of your first name, first last name and birth date, and of each number on your ID with its country, until five years after Didit first kept your face. They cannot be read back: they only tell whether the same details come back on another seed. An ID number that comes back is refused. A name and birth date that come back are settled by face: the same face is refused and a different face passes. If the earlier person's face is gone, the match is refused, unless both IDs are of one country and type and show different national numbers.
- **A lost seed.** So if you lose your seed, expect a new one to be refused an ID signature until those five years end, whether or not you delete your face.
- **Decided by machine.** Didit and our verifier decide each check automatically, and your app shows the reason for a refusal. Nobody changes a result by hand. If you think a check wronged you, write to us: a person reads it and answers.
- **For one hour** after a check that brings free credits, our records could tie your Profiles folder to that check. Then the link is gone.
- **US state laws.** Where a US state's law on face data applies to you, Didit deletes your template sooner.
- **If a deadline slips.** The times in this notice are what normally happens. When Didit or Stripe does not answer us, we keep trying until it does.

**Deleting your face** is how you take back your yes. In the app, open your checks and choose to delete your face. It cannot be undone: Didit erases the template and anything else it still holds of your checks, usually that day. Your signatures keep working, and the scrambled copies stay until their five years end.

## Paying

Stripe takes the payment, and we never see your card.

- **What Stripe sees:** how you pay, your email, your name and country, sometimes a postal code, and your network address. Stripe uses them as its own [privacy notice](https://stripe.com/privacy) says.
- **What we tell Stripe:** for an ID check, only that you are buying one. Never your number, your profiles or anything from your ID. For a pack of credits, also the id of the folder the credits go to, which our app makes your Profiles folder, a folder that is in no market.
- **An ID check is a hold, not a charge.** The price is taken only if the check gives you a new signature. Otherwise the hold is released within 24 hours of paying.
- **What we keep:** of an ID payment, a one-way hash and how it was used, for 30 days, never beside your number. Of a pack, the payment's id, so it is added once.
- **Credits leave your balance as pieces signed blind,** so our host cannot tell which purchase paid for which post or message.
- **Why the law lets us:** our contract with you. The records a UK company must keep for its accounts stay at Stripe for six years.

## What you post, and your messages

What you post on a host is public on purpose. Each profile is a folder on a host you choose, and ours is host.forest.foundation. Another host answers for its own copy.

- **Public:** your profile entry, listings, photos, reviews and reports, and, in People, who you say you know. Anyone can read and copy them, which is how Forest works with nobody in the middle. A listing's place is the point and the radius you chose. Do not post what you want kept private.
- **Signed, not named:** each entry is signed by a key of its folder. Nothing our host stores ties your profiles to each other or to you. It sees your network address while it answers you, and keeps and logs none. The order in which entries arrive is public, so on a quiet host it can hint that two profiles belong together.
- **About you, by others:** a review or a report about your profile lives in its writer's folder, and only its writer can delete it.
- **Messages:** locked on the sender's device, so only the people in the conversation can open them. Our host keeps the locked messages while it runs. It can tell which folders take part and when, never what is said. It cannot tell one person's messages from another's, so it cannot delete only yours: write to us with the conversation's address to have the whole of it removed.
- **What our host keeps:** your entries and files until you replace or delete them, or your folder leaves, and what it drops is overwritten. A deleted entry leaves a public mark that something was removed there, with no content. Of a folder that was deleted or moved it keeps the last signed note (the folder's id and a time, nothing else), so an old copy cannot bring the folder back, and its balance of credits.
- **Why the law lets us:** our contract with you, to store and serve what you post.

## Search and trust

Our index (index.forest.foundation) reads what hosts serve publicly and says which profiles count. It has no login and logs no request.

- **What it keeps:** a copy of public entries from the hosts it lists: profile entries, the proofs that a profile was checked, the proofs your device makes of its trust numbers, listings with the contact you wrote in them, reviews, reports and connections. It keeps no photo, only the link to it at your host. A locked entry is kept as served and never opened. It also keeps when it first saw each profile checked.
- **What it works out and publishes:** whether a profile counts, and why not. Then, for each profile that counts:
  - **confidence,** 0 to 100: how sure the index is that it is one real person, from the checks it shows;
  - **a rating,** 1 to 10, for a market profile: from the reviews that count, with how many people gave it;
  - **trust, voice and Judgment,** for a People profile. Trust rises with the people connected to you both ways and falls with reports about any of your market profiles. Judgment falls when people you connected with are reported. Voice is how much your reviews, reports and connections weigh.
- **Your device carries the numbers between your profiles,** because the index does not know which profiles are one person's. It publishes two lists anyone can download: the weight of reports on each market profile, and the trust numbers of each People profile. From them your app proves, without showing which profiles are yours, the total of the reports about you to your People profile, and your trust and voice to each market profile. A profile whose proof is over 30 days old shows as outdated, and what it wrote weighs nothing.
- **One limit.** A market profile shows the same trust and voice as its person's People profile, in steps of 5, so unusual numbers can hint that two profiles are one person's.
- **An opinion from a formula.** The formula is public and the same for everyone, nobody sets a number by hand, and anyone can work the numbers out again. We decide nothing about you from them: other people read them and decide for themselves. If a review, a report or a connection about you breaks the house rules, tell us: what we remove stops counting, and the numbers follow.
- **It follows the hosts.** Delete an entry at your host and it leaves the index within about a minute.
- **What stays after you delete a folder.** The note that it was deleted. What others wrote about your profile, with the handshake you gave them, until its writer deletes it. And the folder's link: one public line saying which folder showed which profile in which market, so that deleting a folder does not wipe the reviews and reports about its person. A link stays while a review or a report hangs on it, and otherwise goes five years after its folder last counted.
- **Your profile's id never changes.** It comes from your seed and the market, so a new folder in the same market shows the same profile, with the same reviews and reports.
- **What you ask it** travels in the page's address. The index stores none of it, but our hosting provider's logs can hold it with your network address (see below).
- **From other hosts.** If your folder is on a host we do not run and our index lists that host, the index got your public entries from there.
- **Why the law lets us:** our legitimate interest in making public listings findable and honest, and in protecting people from scams, which is also why we handle reports that accuse someone of one. You can object (see Your rights).

## AI apps, the app and the site

- **AI apps.** When you connect an AI app, such as Claude or ChatGPT, your Forest app hands our connector (mcp.forest.foundation) a key for each profile you share, locked with a secret that only your AI app carries. The connector opens it only while it answers your AI app, logs nothing, and deletes it when you end the connection or after 90 days unused. It never gets a key to your Profiles folder, where your signatures and credits are. The AI app reads the conversations and listings of the profiles you shared, the other person's messages included, and its maker handles that text under its own terms. The same holds the other way: if someone you write to has connected an AI app, it reads your messages to them.
- **The app** keeps what it needs on your device, locked with a key from your seed: which passkeys you used, what a check gave back, and your credits.
- **Morning emails, if you turn them on.** One email a morning says there is news in your profiles, never who or what. Our notification service keeps your email, its time zone and language, when you confirmed it, the day of the last email, and, for each profile, a random address and whether it has news. Our host keeps that address beside the folder, to ping it. The service never learns your folders' ids. Nothing is sent until you confirm by the link we email you, an address not confirmed within 7 days is dropped, and every email has a link to stop. Since we run both this service and our host, we could match an email to a folder; we do not. Resend sends the emails and does not track opens or clicks. Why the law lets us: your consent.
- **No tracking.** The app and the site use no cookies or trackers for ads or analytics, so there is nothing to accept. Paying and the checks happen on Stripe's and Didit's own pages, which follow their own rules.
- **The launch list.** If you leave your email on forest.foundation, Resend keeps it on our list, with your consent, so we can write to you about Forest. Unsubscribe and we stop for good: we keep only the address, marked, so that we never write to it again. To stop spam, the sign-up form counts sign-ups from each network address, in memory, and forgets the count within a day.
- **When free face checks are full.** If you leave your email to be told when they open, we keep it on a list of its own at Resend, with nothing else beside it, write to you once, and then delete it. Why the law lets us: your consent.

## Who else handles data, and where

These companies handle data for us, each under a contract that limits what it may do. Stripe and a government's register also act for themselves, under their own notices.

| Who | What for | What they handle | Where |
| --- | --- | --- | --- |
| [Didit](https://didit.me) | The face and ID checks | Everything in a check, as above | European Union (Ireland) |
| [Stripe](https://stripe.com/privacy) | Payments | How you pay, email, name, country, network address | United States and elsewhere |
| [Railway](https://railway.com) | Runs the verifier, host, index and connector | Everything those services handle. Its own logs can hold each request's network address, time and page address | United States |
| [Vercel](https://vercel.com) | Serves the app and the site | Your network address and the page you ask for | United States, and servers near you |
| [Resend](https://resend.com) | All our email: our mailbox, our lists and morning emails | Your email address and what you write | United States |
| A government's register, an identity app or a phone's wallet | The strong way of the ID check | What it is asked to confirm: your name and birth date | Theirs |

- **Outside the UK:** for the EU, the UK's adequacy rules cover the transfer. For the US, the UK-US data bridge where the company is certified, and the UK's standard transfer clauses otherwise.
- **Authorities:** we share data with police or a court only when the law makes us, and then only what it asks for. Since we hold almost nothing that names you, that is usually very little.

## How long we keep things

| What | Where | How long |
| --- | --- | --- |
| Your seed, keys and signatures, with their details | Your device | Until you remove them |
| A check's photos, video and what was read from an ID | Didit | An hour after you pass. A day at most if you do not |
| Your name, birth date and ID's country | Didit | About a day after your newest check |
| The template of your face | Didit | Until you delete it, or five years after Didit first kept it. Sooner where a US state's law says so |
| The scrambled copies | Our verifier | Until five years after Didit first kept your face |
| Your number, your signatures as hashes, tries and gifts | Our verifier | While we run the verifier, so it can hand back a lost signature and give each number one free face check. Ask us and we delete them |
| A refused check's reason | Our verifier | A day |
| A payment's hash | Our verifier | 30 days |
| That you asked to delete your face | Our verifier | 90 days after it ran |
| Your entries and files | Our host | Until you replace or delete them, or your folder leaves |
| Locked messages | Our host | While we run the host, or until a conversation is removed on request |
| A deleted or moved folder's last note, balances, spent pieces and payment ids | Our host | While we run the host |
| Your email for morning emails, and what goes with it | Our notification service | Until you turn them off. 7 days if you never confirm it |
| Copies of public entries | Our index | Until they change or are deleted at their host |
| A folder's link | Our index | While a review or a report hangs on it, and otherwise five years after its folder last counted |
| When a profile was first seen checked | Our index | While a folder shows that check |
| Confidence, ratings and trust numbers | Our index | Until worked out again, whenever what they come from changes |
| A locked row for each AI connection | Our connector | Until you end it, or 90 days unused |
| Payment details | Stripe | As Stripe's notice says. Six years for accounts |
| Request logs | Railway, Vercel | Up to 30 days, and up to a day |
| An email on the launch list | Resend | Until you unsubscribe. Then the address alone, marked as not to be written to |
| Sign-up counts by network address | The site | Up to a day |
| An email left for when free face checks open | Resend | Until that one email is sent |
| Emails you send us | Our mailbox, at Resend | Two years after your matter is closed |

## Your rights

We hold no name for you, so when you write, tell us your number at the verifier or your folder's id. Your app shows both.

- **Delete your face,** in the app, as above. That also withdraws your consent.
- **Delete what you posted,** in the app. It leaves our host at once and our index within about a minute.
- **See a copy** of what our verifier and Didit hold for your number. Your signatures' details are already on your device.
- **Correct it.** A check records your ID as it was read. If it was misread, tell us and we fix what we can.
- **Erase it.** Ask us to delete what our verifier keeps for your number, or a conversation you are in. The scrambled copies stay until their five years end.
- **Object** to the scrambled copies, the index or the request logs. We stop unless our reasons outweigh yours, and we tell you what they are.
- **A folder's link in our index.** Delete the folder first, then ask. We drop the link for a court order, unlawful content, a real danger to you, or a child, and what hung on it stops counting in our index. Otherwise we keep it, because other people's honest reviews depend on it.
- **Restrict** what we do with your data, or **take a copy** to move elsewhere.

Write to support@forest.foundation. It is free, and we answer within a month.

**Complaints.** Write to us first: we confirm we have it within 30 days and tell you what we did. You can also complain to the UK regulator, the [ICO](https://ico.org.uk/make-a-complaint/), at any time, or to the data authority of the country you live in.

**Changes.** Each version of this notice is dated. Before a change that matters takes effect, we say so in the app.
