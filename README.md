# NovaAtlas — Country Data Explorer

A simple, sci‑fi themed web app that lets you **search**, **filter**, and **sort** countries, then open a **detailed view** for each country.

**Built by:** Prince Lola and Aabirah Lone 
**Deployment:** GitHub Pages (recommended: serve from `/docs`)

---

## Purpose

This app was created as a small front‑end project to practice:
- Fetching and rendering JSON data from a public REST API
- Building interactive UI controls (search, filter, sort, details modal)
- Providing good UX states (loading, empty state, errors)
- Accessibility (keyboard navigation, labelled inputs, readable contrast)
- Responsive layout (CSS Grid/Flex)

---

## API Used

**REST Countries API**  
Website: https://restcountries.com/

### Endpoints
- List data (used on initial load):
  - `https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,languages,cca3,subregion,timezones,currencies`
- Details data (used for modal refresh):
  - `https://restcountries.com/v3.1/alpha/{code}`

---

## How to Run Locally

Because this project uses `fetch()`, run it with a local server (not by double‑clicking the HTML file):

### Option 1: VS Code Live Server
1. Open the repository in VS Code  
2. Install Live Server extension  
3. Right‑click `docs/index.html` → Open with Live Server


---

## Features

- ✅ Fetches live country data using `fetch()` + `async/await`
- ✅ Loading indicator while retrieving data
- ✅ Error message + retry button if the network/API fails
- ✅ Empty state if no results match search/filter
- ✅ Search by country name
- ✅ Filter by region
- ✅ Sort by name or population
- ✅ Population format toggle (normal vs compact K/M/B)
- ✅ Details modal (keyboard accessible, Esc to close, focus trapped)
- ✅ Responsive layout (mobile/tablet/desktop)
- ✅ Semantic HTML + labelled inputs

---

## Accessibility Notes

- All form controls are labelled
- Modal supports keyboard (Tab focus trap + Esc close)
- Buttons use real `<button>` elements
- Flag images include `alt` text

---

## Known Issues / Limitations

- Some countries may have missing fields (capital/languages); the app displays `—` in those cases.
- The REST Countries API may rate-limit or be temporarily unavailable.

---



## Credits & Attribution

- Data provided by REST Countries API: https://restcountries.com/  
- This repository was customized into **NovaAtlas** by Prince Lola and Aabirah Lone
- UI icons and symbols use standard Unicode characters


