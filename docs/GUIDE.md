# How to use the SYNM opportunities tool

*A guide for people who don't write code.*

## What it does

Every morning the tool visits about 85 websites that publish opportunities for artists and cultural
organisations: open calls, residencies, grants, mentoring and training. It notes what is **new or changed**
since the day before and writes a short summary of each opportunity. It then:

- sends you an **email** with the list (and a spreadsheet attached);
- sends a short **notification to your phone**;
- puts the same list on a **web page**: <https://talws.github.io/SYNM/>.

You then post the ones you choose to the [SYNM index](https://creativesunite.eu/synm/) on Creatives Unite.
A **button in your browser** fills in SYNM's form for you. **You always check the details and press
Submit yourself**: the tool never posts anything on its own.

The guide has three parts:
- **Part 1** is the daily routine (about 2 minutes per opportunity).
- **Part 2** is the one-time setup (about 30 minutes, done once by whoever manages the tool).
- **Part 3** covers problems and questions.

---

## Part 1. Every day: from the notification to SYNM

### 1. Read the notification or the email

The phone notification says something like: *"SYNM digest 2026-12-05: 4 new or changed. 4 new or changed,
2 expiring soon, 31 open in total."* Tap it to open the web page.

The email has the same list. At the top are the opportunities that are **NEW** (yellow label) or **CHANGED**
(blue label), then all the others still open, sorted by deadline. Each one shows:

- the **status**:
  - *Available*;
  - *Expiring soon* (deadline within 14 days);
  - *Expected* (not open yet);
  - *Check date* (no deadline found);
- the title, organiser, place and a 1-2 sentence summary;
- the SYNM categories already chosen for you (sector, type of activity, who can apply, and so on);
- the money: the amount in euros if stated, and a note with the details;
- a yellow **Check:** box when something needs your judgement. For example:
  - the dates on the page don't agree;
  - the call is outside SYNM's countries (such as the UK, the US or Japan);
  - the amount is above SYNM's €30,000 slider;
  - the page could not be read and the details came from elsewhere.

Decide which ones to post. Summaries are written by a computer, so **always open the opportunity's own
page** (click its title) and check the key facts: deadline, who can apply, amount.

### 2. Post an opportunity with the "SYNM filler" button

You install the button once (step 3 of Part 2, about 2 minutes). Then:

1. Log in to [creativesunite.eu](https://creativesunite.eu/login.php) as usual.
2. Open the **Contribute** page, the form for adding an opportunity.
3. Click **SYNM filler** on your bookmarks bar. A box opens in the bottom-right corner with the
   opportunities waiting to be posted.
4. On the one you want, click **Fill form**. Every field it filled gets an **orange outline**.
5. Go through the form from top to bottom:
   - check every orange field and correct anything that is wrong;
   - fill in any field left empty (the box tells you which ones it couldn't fill);
   - add an image or file yourself if the form asks for one.
6. Click the website's own **Submit** button.
7. Back in the box, click **Mark as posted**. That opportunity won't show again in this browser.

Don't want to post one? You can just ignore it, or click **Mark as posted** to hide it.

**No button?** You can always post by hand: copy each detail from the email into the form.

---

## Part 2. One-time setup

Whoever manages the tool does this once. You need a GitHub account (free) with access to the repository
<https://github.com/talws/SYNM>.

### Step 1. Give the tool its "keys" (Secrets)

The tool needs a few passwords and keys to work. They are stored safely in GitHub, as **Secrets**: nobody can
read them back, not even you, and they never appear on the web page.

To add one:
1. Open <https://github.com/talws/SYNM>.
2. Click **Settings**, then **Secrets and variables**, then **Actions** (all in the left menu).
3. Click the green **New repository secret** button.
4. Type the **Name** exactly as written below, paste the **Secret**, then click **Add secret**.

| Name | What to paste | Where to get it |
|---|---|---|
| `DEEPSEEK_API_KEY` | The AI key that writes the summaries | Sign in at <https://platform.deepseek.com>, then **API keys**, then **Create new API key**. Add a few euros of credit: one day costs about 1-2 cents. |
| `SMTP_HOST` | `smtp.gmail.com` | (if the email is sent from a Gmail account) |
| `SMTP_PORT` | `465` | |
| `SMTP_USER` | The Gmail address that sends the email | Best to use a separate Gmail account just for this tool. |
| `SMTP_PASSWORD` | A Gmail **app password** (16 letters), **not** the normal password | In that Gmail account: <https://myaccount.google.com/apppasswords>. It needs 2-step verification switched on first. Name it "SYNM" and copy the 16 letters. |
| `MAIL_TO` | Who receives the email | One address, or several separated by commas. |
| `NTFY_TOPIC` | A made-up name for your phone notifications | Invent something long and hard to guess, such as `synm-k7q2x9w4`. Anyone who knows it can read the notifications. |

The email and phone settings are optional: without them the tool still runs and updates the web page.

### Step 2. Get the notifications on your phone

1. Install the free **ntfy** app ([Android](https://play.google.com/store/apps/details?id=io.heckel.ntfy) or
   [iPhone](https://apps.apple.com/app/ntfy/id1625396347)).
2. Tap **+** (subscribe to topic) and type exactly the name you chose for `NTFY_TOPIC`.
3. That's it. Each morning's summary arrives there. If something goes wrong, you get an alert marked "failed".

### Step 3. Switch on the web page

1. In the repository, go to **Settings**, then **Pages** (left menu).
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

The page appears at <https://talws.github.io/SYNM/> after the next run.

### Step 4. Run it for the first time

1. In the repository, click **Actions** (top menu).
2. On the left, click **Daily SYNM run**.
3. On the right, click **Run workflow**, then the green **Run workflow** button.
4. Wait 10-30 minutes; the first run reads every website and is the slowest. A green tick means it worked; a
   red cross means it failed (see Part 3).

After that it runs **by itself every morning at about 07:00 (CET)**. You don't have to do anything.

### Step 5. Install the "SYNM filler" button (each person who posts)

1. Open <https://talws.github.io/SYNM/install.html> in the browser you use for Creatives Unite.
2. Follow the three steps on that page: show the bookmarks bar, drag the orange button onto it, done.

The button needs **no extension and no administrator rights**, so it also works on most work computers. It
updates itself: when the tool improves, the button does too.

**Optional, if you can install browser extensions.** Instead of the bookmark, an orange **SYNM filler** button can
sit in the corner of every Creatives Unite page:
1. Install the **Tampermonkey** extension.
2. Open <https://raw.githubusercontent.com/talws/SYNM/main/userscript/synm-filler.user.js> and click **Install**.
3. In Chrome or Edge, also go to **Extensions**, then **Tampermonkey**, then **Details**, and switch on
   **Allow user scripts**.

Both do exactly the same thing. Use whichever your computer allows.

### Step 6 (once, recommended). Help the button learn the form

The tool has not seen SYNM's Contribute form yet, because that needs a login. So the button guesses where the
title, deadline and links go. To make it exact:
1. Open the Contribute page.
2. Click **SYNM filler**, then **Map this form** at the top of the box. This copies a list of the form's
   fields (their names only, nothing you typed).
3. Paste that into an email to whoever maintains the tool.

---

## Part 3. Problems and questions

**I got no email this morning.**
Open the repository's **Actions** page.
- A **red cross** on today's run means it failed: click it to see where. You should also have had a phone alert.
- A **green tick** means the run worked and the email settings need checking (Part 2, step 1). The most common
  cause is the normal Gmail password used instead of an app password.

**The phone alert says "SYNM run failed".**
Usually the AI key ran out of credit, or GitHub had a hiccup.
1. Check your DeepSeek balance.
2. Run it again: **Actions**, then **Daily SYNM run**, then **Run workflow**.

**The button says "Could not load the list of items".**
The web page isn't published yet (Part 2, step 3), or there is no internet connection. The box then asks you to
paste the list instead: open <https://talws.github.io/SYNM/items.json>, select everything, copy, and paste it in.

**The button says "No form on this page".**
You are not on the Contribute page. Log in, open Contribute, and click the button again.

**The button filled something wrong.**
Correct it by hand before you press Submit. The filling is only a starting point. If the same field is always
wrong, use **Map this form** (Part 2, step 6).

**An opportunity is outside Europe. Should I post it?**
That's your call. The tool keeps such calls but marks them with a Check note. Some are open to European artists
(a residency in Japan, for example). Others are only for people from one region.

**Some websites are listed as "could not be read".**
Some sites block automated visitors. The tool respects that and does not force its way in. The bottom of each
email lists them, and **sources/unresponsive.md** in the repository explains each one. Check those sites by hand
now and then, or subscribe to their newsletters.

**How do I add or remove a website?**
1. Open **sources/candidates.csv** in the repository and click the pencil icon to edit it.
2. Add a line in the same format as the others (name, web address, and `listing` for a page that lists many
   calls or `single_call` for one call). Or delete a line.
3. Click **Commit changes**.

The weekly source check, every Monday, picks up the change.

**What does it cost?**
- GitHub: nothing (the repository is public).
- Email and phone notifications: nothing.
- The AI summaries: about 1-2 cents a day with DeepSeek (the first run costs a bit more).

**Is anything private on the web page?**
No. It shows only public information about public calls. The passwords and keys stay in GitHub Secrets and are
never shown. Remember that **anyone can see the repository and the web page**.
