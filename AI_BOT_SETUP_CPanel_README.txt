NOVA CODE STUDIO - LIVE AI CHATBOT SETUP
=======================================

This website now has TWO chatbot modes:

1) Offline fallback mode
   - Works when you double-click index.html.
   - Answers common Nova Code Studio questions.
   - No API key needed.

2) Full live AI auto-reply mode
   - Works after uploading to PHP/cPanel hosting.
   - Uses api/chat.php as a secure backend.
   - Can answer new questions in English and Sinhala.
   - Requires an OpenAI API key.

IMPORTANT
---------
Do NOT paste your API key inside script.js, index.html, or any front-end file.
The API key must stay inside the server file: api/config.php

SETUP STEPS FOR CPANEL
----------------------
1. Upload all files to your cPanel public_html folder.
2. Go to public_html/api/
3. Rename config.example.php to config.php
4. Open config.php and replace:
   PASTE_YOUR_OPENAI_API_KEY_HERE
   with your real OpenAI API key.
5. Save the file.
6. Open your website domain in the browser.
7. Click the AI chat button and ask a question.

FILES ADDED
-----------
api/chat.php          - Secure PHP backend for AI replies
api/config.example.php - API key template
script.js             - Updated to call live AI first, then fallback offline
style.css             - Typing animation added

CONTACT DETAILS IN BOT
----------------------
Phone / WhatsApp: 0762041031
Email: novacodestudio@gmail.com
Starting date: June 2026
Members: Rashmika Sasindu and Chamathki Umayangana

CHANGE BOT KNOWLEDGE
--------------------
Open api/chat.php and edit the $companyProfile section.
You can add more services, prices, projects, or rules.

LOCAL OPENING
-------------
If you double-click index.html on your computer, the live API will not run because PHP needs hosting/server.
But the offline fallback chatbot will still work.

TROUBLESHOOTING
---------------
- If AI replies do not work on hosting, check that PHP cURL is enabled.
- Check that api/config.php exists.
- Check that the API key is correct.
- Check browser console/network tab for api/chat.php errors.
- If there is no API credit, the live AI will fail and fallback answers may appear.
