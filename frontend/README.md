# Frontend (Prototype)

This is a minimal frontend prototype for the Electronics E-commerce app. It uses Tailwind via CDN and a small JavaScript module to fetch products from the backend API.

Quick start

1. Serve the `frontend/` folder with a simple static server (recommended options):

   - VS Code: install Live Server extension and open `frontend/index.html`.
   - Node: from repo root, run (install `serve` once if needed):

     ```powershell
     npm install -g serve
     cd frontend
     serve -l 5500
     ```

2. Open `http://localhost:5500` (or the port your server uses). The page will request `/api/products` on the same origin — if your backend runs on a different origin, update the `fetch` URL in `src/main.js` or run the frontend from the backend origin.

Notes
- This is a prototype; Tailwind CDN is used for quick styling. For production, consider a proper build with Tailwind CLI or a bundler.
- Images default to `/uploads/placeholder.png` if no `image` property exists for a product.
