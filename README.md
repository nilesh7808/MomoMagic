# Momo House

A responsive React menu and ordering website with a Java checkout API.

## Project structure

- `frontend/` — React and Vite menu, cart, and checkout UI
- `backend/` — Java order API

## Run the React site

```sh
cd frontend
npm install
npm run dev
```

## Run the Java API

In a second terminal, from the project root:

```sh
cd backend
mvn compile
mvn exec:java -Dexec.mainClass=com.momohouse.OrderServer
```

The API listens on `http://localhost:8080`. The React checkout posts new orders to `/api/orders`; without the API, the frontend shows a demo confirmation and explains that the order was not saved. The API validates and acknowledges orders in memory and logs their receipt; it does not yet persist orders or process payments.
