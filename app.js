(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const status = $("status-message");
  const routeSummary = $("route-summary");
  const turnList = $("turn-list");
  let map, startMarker, searchMarker, destinationMarker, routeLayer;
  let startPoint = null;

  function message(text) { status.textContent = text; }
  function clearRoute() {
    if (routeLayer) map.removeLayer(routeLayer);
    if (destinationMarker) map.removeLayer(destinationMarker);
    routeLayer = destinationMarker = null;
    routeSummary.hidden = true;
    turnList.hidden = true;
    turnList.replaceChildren();
  }
  function pin(point, label, kind) {
    const marker = L.marker([point.lat, point.lon]).addTo(map).bindPopup(label);
    if (kind === "start") {
      if (startMarker) map.removeLayer(startMarker);
      startMarker = marker;
    } else if (kind === "destination") {
      if (destinationMarker) map.removeLayer(destinationMarker);
      destinationMarker = marker;
    } else {
      if (searchMarker) map.removeLayer(searchMarker);
      searchMarker = marker;
    }
    marker.openPopup();
    return marker;
  }
  async function geocode(query) {
    const url = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" + encodeURIComponent(query);
    const response = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("Place search is temporarily unavailable. Please try again.");
    const results = await response.json();
    if (!results.length) throw new Error("No matching place found. Try a nearby city or a more specific address.");
    return { lat: Number(results[0].lat), lon: Number(results[0].lon), name: results[0].display_name };
  }
  async function searchPlace(event) {
    event.preventDefault();
    const query = $("place-search").value.trim();
    if (!query) return message("Type a city, address or landmark to search.");
    try {
      message("Searching for that place…");
      const point = await geocode(query);
      clearRoute();
      map.setView([point.lat, point.lon], 15);
      pin(point, point.name, "search");
      message("Showing: " + point.name);
    } catch (error) { message(error.message); }
  }
  function locateMe() {
    if (!navigator.geolocation) return message("This browser does not support location access.");
    message("Waiting for location permission…");
    navigator.geolocation.getCurrentPosition((position) => {
      startPoint = { lat: position.coords.latitude, lon: position.coords.longitude };
      map.setView([startPoint.lat, startPoint.lon], 16);
      pin(startPoint, "Your current location", "start");
      message("Your location is marked. Enter a destination to calculate a driving route.");
    }, (error) => {
      const reason = error.code === 1 ? "Location permission was denied." :
        error.code === 2 ? "Your location could not be determined." : "Location request timed out.";
      message(reason + " You can still search for places and set a starting point by searching for an address.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  }
  async function calculateRoute(event) {
    event.preventDefault();
    const query = $("destination-search").value.trim();
    if (!query) return message("Enter a destination first.");
    if (!startPoint) return message("Tap MY LOCATION first to set your starting point.");
    try {
      message("Finding destination and calculating driving route…");
      clearRoute();
      const destination = await geocode(query);
      const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lon},${startPoint.lat};${destination.lon},${destination.lat}?overview=full&geometries=geojson&steps=true`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("The route service is unavailable. Please try again later.");
      const data = await response.json();
      if (data.code !== "Ok" || !data.routes || !data.routes.length) throw new Error("No driving route was found for those locations.");
      const route = data.routes[0];
      pin(destination, "Destination: " + destination.name, "destination");
      routeLayer = L.geoJSON(route.geometry, { style: { color: "#f02f45", weight: 5, opacity: .92 } }).addTo(map);
      map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });
      const km = (route.distance / 1000).toFixed(1);
      const minutes = Math.round(route.duration / 60);
      routeSummary.textContent = `${km} km · about ${minutes} min driving`;
      routeSummary.hidden = false;
      const steps = route.legs.flatMap(leg => leg.steps || []).filter(step => step.name || step.maneuver);
      steps.slice(0, 8).forEach((step) => {
        const item = document.createElement("li");
        const instruction = step.maneuver?.type === "depart" ? "Start" :
          step.maneuver?.type === "arrive" ? "Arrive" :
          [step.maneuver?.modifier, step.maneuver?.type].filter(Boolean).join(" ") || "Continue";
        item.textContent = `${instruction}${step.name ? " onto " + step.name : ""}`;
        turnList.appendChild(item);
      });
      turnList.hidden = turnList.children.length === 0;
      message("Driving route calculated. Follow local road signs and use a safe, legal route.");
    } catch (error) { message(error.message); }
  }
  function initialize() {
    if (!window.L) {
      message("The map library did not load. Check your internet connection and reload this page.");
      return;
    }
    map = L.map("map", { zoomControl: true }).setView([20, 0], 2);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Tiles © Esri"
    }).addTo(map);
    message("Satellite map ready. Search for a place or allow location access to begin.");
  }
  $("search-form").addEventListener("submit", searchPlace);
  $("route-form").addEventListener("submit", calculateRoute);
  $("locate-button").addEventListener("click", locateMe);
  $("clear-button").addEventListener("click", () => { clearRoute(); message("Route cleared."); });
  $("reset-button").addEventListener("click", () => { map.setView([20, 0], 2); message("Returned to world view."); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
  else initialize();
})();
