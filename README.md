# Interactive Periodic Table

A student- and university-friendly interactive Periodic Table of Elements built with **React**, **TypeScript**, and **Vite**, configured for static deployment on **GitHub Pages**.

## Features

- **18-Column Periodic Table Grid**: Displays all 118 elements with period/group placement, `s`-, `p`-, `d`-, and `f`-block filtering, Lanthanide/Actinide rows, and Group 3 (`La–Ac`) convention indicators.
- **Periodic Trend Exploration**: Switch between chemical categories, valence electrons, Pauling electronegativity, atomic radius (pm), and first ionization energy (kJ/mol), with a colorblind-safe palette toggle.
- **Live Inspector & Bohr Model**: Preview elements via hover, focus, search, atomic number slider (`Z`), or arrow keys (`←` `↑` `↓` `→`), complete with an inline SVG Bohr shell model that highlights the outermost shell.
- **Temperature Phase Explorer**: Adjust temperature in Kelvin (`0 K` to `6000 K`, with a room-temperature reset) to inspect solid, liquid, and gas transitions.
- **Dedicated Element Detail Page (`#/element/:atomicNumber`)**: Opens a deeper reference view with electron configurations, oxidation states, successive ionization energies, specimen photography, and links to external chemistry resources.
- **Build-Time Data Validation**: `scripts/validate-data.mjs` checks that `src/data/elements.json` has unique atomic numbers, no overlapping grid coordinates, and electron shell counts that sum to `Z`.

## Tech Stack

- **Framework & Tooling**: React, TypeScript, Vite, Oxlint
- **Routing**: `react-router` (`HashRouter` for GitHub Pages subpath compatibility)
- **Styling**: CSS Grid and custom stylesheets (`src/styles/periodic-table.css`, `src/App.css`, `src/index.css`)
- **CI/CD**: GitHub Actions (`.github/workflows/deploy.yml`)

## Data & External APIs

- **Local Dataset (`src/data/elements.json`)**: Generated via `scripts/generate-elements.mjs` and validated before builds, keeping `null` for unmeasured superheavy properties rather than inventing values.
- **External Research & Specimen Sources** (fetched on demand on element detail pages; no image files are bundled locally):
  - `Bowserinator/Periodic-Table-JSON`
  - Wikipedia REST API
  - PubChem PUG-View API & NIST Atomic Spectra links
