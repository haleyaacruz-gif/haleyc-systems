# Lab 5: Website Teardown

**Student:** Haley Cruz  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** December 1, 2026

---

## 1. Website / Application Inspected

- **Site / App Name:** Target.com (Deals page)
- **Exact Full Page URL:** Not recorded in my screenshots *(the full browser address bar was not visible)*
- **Page Content Observed:** Target's **Deals** page displaying a **Deals** heading, a **`Target > Deals`** breadcrumb, a **sign-in prompt**, and **shopping categories**.
- **Why I chose it:** I chose Target because it is a large retail website with many features, images, products, and interactive elements to examine.

---

## 2. Observations from Browser DevTools

### A. Network Summary & Request Overview (Two Separate Captures)
> These two Network summaries were captured at different times with different DevTools filters selected and are recorded separately.

1. **First screenshot (`All` filter selected):**
   - **Total requests:** `38` requests
   - **Data transferred:** `253 kB` transferred
   - **Resources:** `923 kB` resources
2. **Later screenshot (`Fetch/XHR` filter selected, displayed as `filtered / total`):**
   - **Requests:** `103 / 221` requests
   - **Data transferred:** `257 kB / 1,313 kB` transferred
   - **Resources:** `1,234 kB / 5,504 kB` resources

- **Page load time:** Not recorded in my screenshots
- **HTML / CSS / JS structure observed:** Not recorded in my screenshots (beyond the rendered Deals heading, `Target > Deals` breadcrumb, sign-in prompt, and shopping categories)
- **Request types & client-side resources observed:** `XHR`, `Fetch`, `PNG`, and `WebP` (image and `.webp` resources, including `event.png`)
- **External domains observed:**
  - `collector-pxgwpp4wus.px-cloud.net` *(verified from the inspected `collector` request; *inference*: appears to be a third-party data-collection endpoint based on its domain and `/api/v2/collector` path)*
  - **Additional verified external domains (to reach 3 total) & confirmed purposes:** Not recorded in my screenshots
- **Role of external domains (general explanation):** External domains on large retail websites can support analytics, advertising, payment processing, and website resources such as images.

### B. Visible Requests, HTTP Status Codes & Inspected `collector` Request

- **Visible request names and status codes across the screenshots:**
  - `web` — `200` (`XHR`; full URL & response body: Not recorded in my screenshots)
  - `page` — `200` (`XHR`; full URL & response body: Not recorded in my screenshots)
  - `collector` — `200` (`XHR`; inspected in detail below)
  - `traces` — `200` (`Fetch`; full URL & response body: Not recorded in my screenshots)
  - `event-stream` — `204` (`Fetch`; full URL & response body: Not recorded in my screenshots)
  - `viewed_impression` — `201` (full URL & response body: Not recorded in my screenshots)
  - `traffic_source` — `201` (full URL & response body: Not recorded in my screenshots)
  - `redirect` — `302` (full URL & response body: Not recorded in my screenshots)
  - Also visible in the filtered list: `activeview` and `event.png` (full URLs & response bodies: Not recorded in my screenshots)

- **Inspected Fetch/XHR Request (`collector`):**
  - **Request Name:** `collector`
  - **Request URL:** `https://collector-pxgwpp4wus.px-cloud.net/api/v2/collector`
  - **HTTP Method:** `POST`
  - **Status Code:** `200 OK`
  - **Actual Response Body (JSON):**
    - `do`: `null`
    - `ob`: long encoded/opaque string *(the `ob` value was not human-readable, so no assumptions are made about what the encoded data contains)*
  - **Inference (not a confirmed purpose):** Based on the endpoint name (`/api/v2/collector`) and external domain (`collector-pxgwpp4wus.px-cloud.net`), this request appears to be used for third-party data collection.

- **Significance of Observed HTTP Methods and Status Codes:**
  - **`POST` (on `collector`):** Sends data in the request body from the browser to the server/endpoint.
  - **`200 OK` (`web`, `page`, `collector`, `traces`):** The request succeeded and the server returned a normal response.
  - **`201 Created` (`viewed_impression`, `traffic_source`):** Indicates the server accepted the request and created/recorded a new resource or event.
  - **`204 No Content` (`event-stream`):** The request succeeded, and the server returned no response body.
  - **`302` (`redirect`):** Temporary redirect instructing the browser/client to follow another URL.

### C. Hosting, Server, & Response Headers
- **Response headers observed for `collector` (`POST https://collector-pxgwpp4wus.px-cloud.net/api/v2/collector`):**
  - `Content-Type`: `application/json; charset=utf-8`
  - `Content-Length`: `1052`
  - `Date`: `Tue, 01 Dec 2026 12:19:17 GMT`
  - `Via`: `1.1 google`
  - `Access-Control-Allow-Origin`: `https://www.target.com`
  - `Access-Control-Allow-Credentials`: `true`
  - `Access-Control-Allow-Methods`: `GET, HEAD, PUT, PATCH, POST, DELETE`
  - `Alt-Svc`: `h3=":443"; ma=2592000`
  - `Timing-Allow-Origin`: `*`
- **What these headers show:** `Access-Control-Allow-Origin: https://www.target.com` confirms Cross-Origin Resource Sharing (CORS) allowing Target's origin (`https://www.target.com`) to send requests to `collector-pxgwpp4wus.px-cloud.net`, while `Via: 1.1 google` indicates that this third-party `collector` response passed through Google proxy/routing infrastructure.
- **Additional hosting/CDN details and Target's main document response headers:** Not recorded in my screenshots

### D. Browser Storage & State
- **Cookie names:** Not recorded in my screenshots
- **Local Storage key names:** Not recorded in my screenshots
- **Session Storage key names:** Not recorded in my screenshots

---

## 3. Architecture Summary & Takeaways

- **How the Browser Displays the Deals Page & Uses Fetch/XHR:** The browser renders Target's Deals page UI (the Deals heading, `Target > Deals` breadcrumb, sign-in prompt, and shopping categories) and loads assets like PNG/WebP images. Fetch/XHR requests allow the browser to communicate with servers in the background to retrieve or send data without reloading the entire page—for example, when a user searches for a product or interacts with a page, the browser can send additional requests to retrieve updated information.
- **Browser-Side vs. Server-Side Responsibilities:** The browser displays the website, handles user interactions, and sends HTTP requests (including background Fetch/XHR calls). The server processes incoming requests, retrieves or records information, and sends HTTP responses (such as JSON data, redirects, or status codes) back to the browser.
- **Surprises & What I Learned:** I was surprised by how many different requests and external services can be involved in loading one website. I learned that a website is made up of many connected pieces working together.
