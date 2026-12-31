# Gmail SMTP Setup for Lambda (Baby-Step Guide)

This lets Lambda send **real 6-digit verification emails** straight from your Gmail account.

> **Important Heads-Up about PythonAnywhere:**
> PythonAnywhere **free tier** blocks outbound connections to `smtp.gmail.com` unless you upgrade to a paid plan ($5/mo Hacker plan).
> - **Locally on your laptop:** Works 100% free right now!
> - **On paid PythonAnywhere / Railway / Render:** Works 100% with the exact same `.env` lines below.

## Step 1 — Turn ON 2-Step Verification on Gmail
1. Open [myaccount.google.com/security](https://myaccount.google.com/security).
2. Sign in with the Gmail address you want Lambda to send emails from.
3. Click **2-Step Verification** and follow the prompts to turn it **ON** (Google requires this before letting you create an App Password).

## Step 2 — Create a 16-letter Gmail App Password
1. Visit [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (or search "App passwords" in your Google Account search bar).
2. Type a name like `Lambda Portal` and click **Create**.
3. Google shows a **16-character password** (looks like `abcd efgh ijkl mnop`).
4. Copy it and **remove the spaces** so it looks like `abcdefghijklmnop`.
   - Do **NOT** use your normal Gmail login password — Gmail will reject it!
   - Do **NOT** share or commit this password to GitHub.

## Step 3 — Add it to your backend `.env` file
Open `backend/.env` (create it if you only have `.env.example`) and add:

```env
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=abcdefghijklmnop
```

(No quotes, no spaces inside the 16-letter password.)

## Step 4 — Test it
1. Restart your Django backend (on PythonAnywhere, click **Reload** on the **Web** tab).
2. Go to Lambda's `/signup` page and register with a real email address you can open.
3. You should land on `/verify-email` and receive a **6-digit code** in your inbox (check Spam too!).
4. Enter the 6 digits and click **Verify Email**.

## Step 5 — Quick test from Bash (optional)
Run this inside `backend/` with your virtualenv active to verify Gmail SMTP works:

```bash
python manage.py shell -c "from django.core.mail import send_mail; from django.conf import settings; print(send_mail('Lambda SMTP Test', 'If you see this, Gmail SMTP works!', settings.DEFAULT_FROM_EMAIL, [settings.EMAIL_HOST_USER], fail_silently=False))"
```

If it prints `1`, Gmail accepted and sent your email!
