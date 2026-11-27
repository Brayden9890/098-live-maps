# 098 LIVE MAPS

A mobile-friendly satellite map website that can be hosted as a static site with GitHub Pages.

## Included
- Esri World Imagery satellite basemap
- Place search using OpenStreetMap Nominatim
- Optional current-location marker using browser geolocation
- Driving route line, estimated distance/time and a few route steps using OSRM
- Responsive layout for phones and desktops

## Run locally
Because browser location permissions require a secure context, use GitHub Pages (HTTPS) for the full experience. You can also preview the site locally with a simple static web server.

## Publish with GitHub Pages
1. Sign in to GitHub and create a **public** repository named `098-live-maps` (or another name you choose).
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository's top level.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/098-live-maps/`.

## Important service notes
- Location access works only on HTTPS (such as GitHub Pages) or localhost, and only after the visitor grants permission.
- The site does not continuously track or share a person's location. It requests a one-time location fix when the visitor taps **MY LOCATION**.
- Search uses the public Nominatim service. Its public instance has a usage policy and is not intended for heavy or commercial traffic. For a larger public launch, use a geocoding provider with an appropriate plan and API key.
- Driving routes use the public OSRM demo service. It may have usage limits and is not a guaranteed production navigation service.
- Satellite tiles are provided by Esri. Review Esri's current terms and attribution requirements before commercial use or high-traffic deployment.
- This is a route-planning prototype, not a certified navigation system. It does not provide live traffic, turn-by-turn voice guidance, or guaranteed road conditions. Always obey road signs and local laws.
- External map, search and routing services require an internet connection.
