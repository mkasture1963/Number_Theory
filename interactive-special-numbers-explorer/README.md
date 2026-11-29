# Interactive Special Numbers Explorer

**An AI-Assisted Module to Explore the Fun of Number Theory**

An educational web project for exploring special integer families through definitions, exact computations, bounded sequence searches and curated mathematical references.

## Project credits

- **Academic Mentor:** Dr. M. M. Shikare
- **Structure Designer & Principal Developer:** Prof. Madhukar Kasture
- **Technical Advisor & Testing Engineer:** Dr. M. G. Shrigan

## Repository layout

```text
.
├── docs/                         # GitHub Pages static frontend
│   ├── index.html
│   └── assets/
│       ├── styles.css
│       ├── app.js
│       └── api-config.js         # Set backend URL after Phase B
├── backend/                      # Python Flask API for Render
│   ├── app.py
│   ├── requirements.txt
│   ├── Procfile
│   ├── render.yaml
│   ├── runtime.txt
│   └── .env.example
├── .github/workflows/
│   └── pages.yml                 # GitHub Pages deployment workflow
├── .gitignore
├── LICENSE.txt
├── CITATION.cff
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
└── README.md
```

## Features

- Dark-violet interface with randomized animated digits 0–9 (10–50px)
- Distinct pastel cards and contrasting bold text
- Eight learning screens and three-number navigation strip
- Zoom animation on the title screen
- Mathematical number-family catalogue and formula explanations
- Flask API for integer properties, factorization, proper-divisor sum, Euler's totient and bounded sequence generation
- Curated clickable reference links

## Phase A — Upload repository and publish frontend

1. Create a **Public** repository on GitHub named `interactive-special-numbers-explorer`.
2. Upload the complete contents of this package to the repository root (upload the contents, not the outer ZIP folder).
3. Commit the files to the `main` branch.
4. Open **Settings → Pages**.
5. Set **Build and deployment → Source** to **GitHub Actions**.
6. The included `.github/workflows/pages.yml` deploys the `docs/` folder.
7. Wait for the workflow to finish in the **Actions** tab.

The site URL will follow this pattern:

`https://YOUR-USERNAME.github.io/interactive-special-numbers-explorer/`

The frontend will display a helpful message for computation until the Phase B API URL is configured.

## Phase B — Deploy the Python API

### Render deployment

1. Create/sign in to a Render account.
2. Select **New → Blueprint** (or create a Web Service) and connect this GitHub repository.
3. If using Blueprint, Render reads `backend/render.yaml`.
4. If creating a Web Service manually, configure:
   - Root Directory: `backend`
   - Runtime: Python
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app`
   - Health check path: `/api/health`
5. Set environment variable `FRONTEND_ORIGIN` to the exact GitHub Pages origin, without a trailing slash:
   `https://YOUR-USERNAME.github.io`
6. Deploy. Copy the service URL, for example `https://special-number-explorer-api.onrender.com`.

### Connect frontend to API

1. Open `docs/assets/api-config.js`.
2. Replace `https://YOUR-RENDER-SERVICE.onrender.com` with the actual Render service URL.
3. Commit and push the change.
4. GitHub Pages redeploys automatically.

`api-config.js` should contain the service base URL only; do not append `/api`.

## Local testing

### Frontend only
Open `docs/index.html` in a browser to inspect the visual frontend. API-driven calculations need the backend.

### Backend
From the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The API listens at `http://127.0.0.1:5000`. For full local frontend/API testing, serve the `docs` directory using a local static server and set `FRONTEND_ORIGIN` to that local origin, or run a local combined server during development.

## Implemented families

Prime, perfect, abundant, deficient, Armstrong/narcissistic, palindrome, triangular, square, cube, Fibonacci, Harshad/Niven, automorphic, happy, factorion, Kaprekar (documented decimal split), evil, odious, powerful and sphenic numbers.

## Mathematical and research integrity

- Computations are algorithmic tests over stated finite ranges.
- Sequence generation is bounded; absence of a term within a search limit is not proof of nonexistence.
- Computational experiments may suggest conjectures but do not constitute proofs.
- The references are a curated literature scan, not an exhaustive systematic review.

## References

1. OEIS, *The On-Line Encyclopedia of Integer Sequences*: https://oeis.org/
2. Wolfram MathWorld, *Integer Sequence*: https://mathworld.wolfram.com/IntegerSequence.html
3. N. J. A. Sloane, *A Handbook of Integer Sequences Fifty Years Later*: https://doi.org/10.1007/s00283-023-10266-6
4. NIST, *Digital Library of Mathematical Functions*: https://dlmf.nist.gov/
5. NIST DLMF §24.17, *Number-theoretic applications*: https://dlmf.nist.gov/24.17
6. OEIS, *Hints*: https://oeis.org/hints.html

## Public access and licensing

This repository is intended for public educational access. The included `LICENSE.txt` preserves the author's rights pending a deliberate licensing choice. If you wish to permit reuse, modification and redistribution, replace it with a license you explicitly select (for example, MIT) and update the copyright/credit statement accordingly.
