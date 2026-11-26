# ULTIMATE JARVIS — Web Starter

A responsive public-facing JARVIS chat website with an abstract cyan AI-core design (no character or armor imagery).

## Important difference from the desktop app

Your uploaded Python project is a Tkinter desktop app. A public website cannot read or control each visitor's laptop battery, volume, brightness, Notepad, or installed apps. Those remain local-desktop features and must not be exposed as remote website commands.

This starter keeps the web version safe: visitors can chat with JARVIS and use browser speech-to-text where supported. The Gemini API key stays on the server.

## Run on Windows 11

1. Install Python 3.11 or newer.
2. Extract the ZIP folder.
3. Open Command Prompt in this folder.
4. Run:

   ```bat
   py -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   copy .env.example .env
   ```

5. Open `.env` in Notepad and replace `PASTE_YOUR_KEY_HERE` with your Gemini API key.
6. Start the website:

   ```bat
   py -m uvicorn app:app --reload
   ```

7. Open `http://127.0.0.1:8000` in Chrome.

The website shell loads without a key, but AI chat requires a valid server-side key.

## Gemini key

Get a key from Google AI Studio: https://aistudio.google.com/app/apikey

Check current model availability, free-tier quotas, regional eligibility, and terms before use. Do not commit `.env` or paste the key into the website's HTML/JavaScript. Ask a parent/guardian to help with account setup where needed.

## Deploy on Render

1. Create a GitHub repository and upload the project files (do NOT upload `.env`).
2. In Render, create a new **Blueprint** and connect the repository.
3. Render reads `render.yaml`. Add `GEMINI_API_KEY` in the service's Environment settings.
4. Deploy. Render assigns a public `*.onrender.com` address.
5. Test `/health`, then test a chat message.

Free web services may sleep after inactivity and have usage/resource limits. Check current Render plan terms. A public website also needs rate limiting, abuse monitoring, and a privacy notice before wide promotion.

## Search engines

After deployment, add a sitemap and submit the site in Google Search Console. Indexing and ranking are not immediate or guaranteed.
