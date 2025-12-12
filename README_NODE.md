# Running the Portfolio with Node (Express) backend

This project includes a small Express backend (`server.js`) that serves the static site and provides a POST endpoint at `/api/contact` to send contact emails using SMTP (via `nodemailer`).

Quick start (Windows PowerShell):

1. Open a PowerShell terminal in `b:\ai-hub\portfolio`

2. Copy the example env file and edit `.env` with real SMTP credentials (Mailtrap or your SMTP provider):

```powershell
copy .env.example .env
# then open .env in your editor and fill values
```

3. Install dependencies and start the server:

```powershell
npm install
npm start
```

4. Open the site in the browser:

```
http://localhost:8000
```

Notes:
- By default the server serves files from the `portfolio` directory so your existing `index.html`, `styles.css`, and `script.js` will work unchanged (the contact form now posts to `/api/contact`).
- For development, use Mailtrap (recommended) or MailHog to capture outgoing messages instead of sending to real recipients.
- If you want to run with auto-restart on changes, install `nodemon` globally and run `npm run dev`.

Security:
- Do not commit `.env` to source control. Use environment variables in production.
