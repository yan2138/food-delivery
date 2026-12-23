# Food Delivery Frontend Project

Frontend study project for a food delivery service, built with pure native web technologies.

## Quick Start

1. Open a terminal in this folder and run `python -m http.server 8000`.
2. Open `http://localhost:8000/` in a modern browser. Do not open `index.html` directly from the file system.
3. Log in with the demo account: `demo@food.local` / `demo1234`.

The demo account works without the course API. If the API is reachable, real accounts and orders are used as well.

## Technology Stack
- **HTML5**
- **CSS3**
- **Vanilla JavaScript** (ES6+)
- **Client-side routing** with the History API
- **LocalStorage** for the cart and the session token
- **Fetch API** for the account and order endpoints

## Architecture Overview
The application follows a Single Page Application (SPA) architecture:
- **Router**: `js/utils/router.js` handles client-side navigation and the route guard.
- **State Management**: `js/state/store.js` manages the session token and auth helpers; the cart helpers live in `home.js` and `cart.js`.
- **API Layer**: `js/api/api.js` wraps Fetch calls to the course account/order API and falls back to local demo data when the API is unavailable.
- **Pages**: Individual modules in `js/pages/` render the UI.

![Architecture Diagram](./architecture.png)
*Figure 1: High-level frontend architecture.*

For the full module map and data flow, see [02 Architecture and data model](https://pm.kreosoft.ru/kb?doc=01a12f95-8e65-73d5-8427-552ef4c2d783). For a short overview, see [01 Project overview](https://pm.kreosoft.ru/kb?doc=01a0e657-5b82-710b-84e4-9e0d1e99201d).

## Project Structure
```text
index.html
css/
  style.css
js/
  api/
    api.js
  pages/
    home.js
    login.js
    registration.js
    cart.js
    profile.js
    orders.js
  state/
    store.js
  utils/
    router.js
knowledge/
  1.txt
  2.txt
```

## Main Features

1. **User Authentication**: Registration and login interfaces with client-side validation (email format, password length, required fields) and error messages.
2. **Dynamic Food Menu**: Five dishes with names, prices, descriptions, and categories.
3. **Real-time Search**: Filters the dish list by name as the user types in the search input.
4. **Category Filtering**: Filters dishes by All, Meat, or Vegetable and combines the filter with the search term.
5. **Shopping Cart Management**: Adds items to the cart and persists the cart in the browser's LocalStorage.
6. **Cart Modifications**: Increases or decreases quantities, removes items, and recalculates the subtotal and total in real time.
7. **Clear Cart**: Empties the cart after a confirmation prompt.
8. **Order History & Status**: Shows the order list from the course API or a demo fallback order, with colour-coded status badges.
9. **User Profile**: Displays the account fields from the profile endpoint and provides a Logout action.
10. **Mobile Responsive Design**: Adjusts the layout for screens narrower than 600 px.

## How to Run

See [04 Local setup and troubleshooting](https://pm.kreosoft.ru/kb?doc=01a0e659-2f7c-7a3f-b08a-51b095381455) for the full setup and troubleshooting notes.

1. Clone the repository:
   ```bash
   git clone https://github.com/yan2138/food-delivery.git
   cd food-delivery
   ```
2. Serve the project over HTTP:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000/` in a modern browser.

Do not open `index.html` directly from the file system: the router uses the History API and expects an HTTP path such as `/`. The app tries the course API first; if it is unreachable, account, profile, and order flows use the local demo fallback described below.

## Knowledge Base

- [01 Project overview](https://pm.kreosoft.ru/kb?doc=01a0e657-5b82-710b-84e4-9e0d1e99201d)
- [02 Architecture and data model](https://pm.kreosoft.ru/kb?doc=01a12f95-8e65-73d5-8427-552ef4c2d783)
- [03 Data storage and API contract](https://pm.kreosoft.ru/kb?doc=01a2a15e-237f-7060-b064-c7e9178807a3)
- [04 Local setup and troubleshooting](https://pm.kreosoft.ru/kb?doc=01a0e659-2f7c-7a3f-b08a-51b095381455)
- [05 Verification and release checklist](https://pm.kreosoft.ru/kb?doc=01a186c6-3a82-7f50-aac8-f01fd9a2a4a3)
- [06 Decision Record](https://pm.kreosoft.ru/kb?doc=01a186c2-28b9-75d5-9e48-6760c782d780)
- [07 Tech stack and dependencies](https://pm.kreosoft.ru/kb?doc=01a2a15e-23c4-77ad-b210-86f2157ce28e)
- [08 Authentication and route guard](https://pm.kreosoft.ru/kb?doc=01a2a15e-2406-79a7-b447-80c89415ecaa)
- [09 Sources and definition of done](https://pm.kreosoft.ru/kb?doc=01a2a15e-244c-752e-bcba-67c8336ba1df)

## Notes
- The cart is stored in LocalStorage under the `cart` key.
- The session token is stored in LocalStorage under the `token` key.
- Account, profile, and order data normally come from `https://food-delivery.int.kreosoft.space/api`; if the API is unreachable, the app falls back to local demo data in LocalStorage.
- The seeded demo account is `demo@food.local` / `demo1234`. Additional accounts can be registered locally while the API is unavailable.
- Checkout creates a local order (stored under the `demoOrders` LocalStorage key) and navigates to the orders page; local orders are shown alongside any orders returned by the API.
- The demo fallback stores users under `demoUsers` and the active demo user under `demoCurrentUser`; the demo account's password is stored as a SHA-256 hash.
- The API wrapper uses a 3-second request timeout and remembers that the API is unavailable until the page is reloaded.
- The repository `knowledge/` folder contains starter text copies; the Kreo PM knowledge base is the source of truth.
