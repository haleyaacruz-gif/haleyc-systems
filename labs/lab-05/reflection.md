# Lab 5: Personal Reflection

**Student:** Haley Cruz  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** December 1, 2026

---

### Question 1: How does posting a message work between the browser, server, and database?

When I click Post, the browser sends the message to the server through a POST request. The server validates the message, saves it in the SQLite database, and returns a response. The browser then displays the saved message.

---

### Question 2: Why is server-side validation necessary even when input runs in the browser?

The message input runs in the browser, but it should not be trusted because users can change or bypass browser-side code. The server needs to validate the message before saving it.

---

### Question 3: What did you learn about how large websites work from your teardown and network inspection?

I learned that large websites use many different requests, services, and external domains to load content and provide features. The browser and server work together to make the website function.

---

### Question 4: What was your overall takeaway from Lab 5?

This lab helped me understand how the frontend and backend work together. I also learned why databases are important for storing information and allowing it to remain available instead of relying only on browser storage.
