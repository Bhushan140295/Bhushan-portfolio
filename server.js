require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (your existing index.html, css, js, images)
app.use(express.static(path.join(__dirname)));

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Missing name, email or message' });
  }

  const mailtrapApiToken = process.env.MAILTRAP_API_TOKEN;
  const toEmail = process.env.TO_EMAIL || 'bhushan.devops@gmail.com';
  const fromEmail = process.env.FROM_EMAIL || 'hello@demomailtrap.co';

  if (!mailtrapApiToken) {
    console.error('MAILTRAP_API_TOKEN not set in .env');
    return res.status(500).json({ success: false, message: 'Email service not configured' });
  }

  const mailBody = {
    from: { email: fromEmail, name: 'Portfolio Contact' },
    to: [{ email: toEmail }],
    subject: `Portfolio contact from ${name}`,
    html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
           <p><strong>Email:</strong> ${escapeHtml(email)}</p>
           <p><strong>Message:</strong><br/>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`,
    category: 'Portfolio Contact'
  };

  try {
    const response = await fetch('https://send.api.mailtrap.io/api/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mailtrapApiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(mailBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Mailtrap API error:', response.status, errorData);
      return res.status(response.status).json({ success: false, message: 'Failed to send email via Mailtrap' });
    }

    const result = await response.json();
    console.log('Email sent via Mailtrap:', result);
    return res.json({ success: true, message: 'Email sent successfully', result });
  } catch (err) {
    console.error('Error calling Mailtrap API:', err);
    return res.status(500).json({ success: false, message: 'Failed to send email' });
  }
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}

app.listen(PORT, () => {
  console.log(`Portfolio server listening on http://localhost:${PORT}`);
});
