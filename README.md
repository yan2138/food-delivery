# Food Delivery Frontend Project

Frontend study project for a food delivery service, built with pure native web technologies.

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
- **API Layer**: `js/api/api.js` wraps Fetch calls to the course account/order API.
- **Pages**: Individual modules in `js/pages/` render the UI.

![Architecture Diagram](./architecture.png)
*Figure 1: High-level frontend architecture.*

For more details, see the Knowledge Base articles 01 Project overview and 02 Architecture and data model.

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

See the Knowledge Base article 04 Local setup and troubleshooting for the full setup and troubleshooting notes.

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

Do not open `index.html` directly from the file system: the router uses the History API and expects an HTTP path such as `/`. Account, profile, and order pages also need the course API to be reachable.

## Notes
- The cart is stored in LocalStorage under the `cart` key.
- The session token is stored in LocalStorage under the `token` key.
- Account, profile, and order data come from `https://food-delivery.int.kreosoft.space/api`; the orders page falls back to a demo order when the API returns nothing or fails.
- The checkout flow clears the cart and navigates to the orders page; it does not create an order through the API.
- The repository `knowledge/` folder contains starter text copies; the Kreo PM knowledge base is the source of truth.
