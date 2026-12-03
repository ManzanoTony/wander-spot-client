import axios from "axios";

// asks Nominatim (the free OpenStreetMap search) where a town or place is.
// It gives back [latitude, longitude], or null if nothing was found.
// If Nominatim doesn't answer, axios throws an error and the page shows a message.
// Nominatim rules: max 1 search per second, so I only search on Enter or the Search button (not while typing)
async function searchTown(text) {
  const response = await axios.get("https://nominatim.openstreetmap.org/search", {
    params: { q: text, format: "json", limit: 1 },
  });

  if (response.data.length === 0) {
    return null;
  }

  // Nominatim sends the numbers as text, so I turn them into real numbers
  const result = response.data[0];
  return [Number(result.lat), Number(result.lon)];
}

export default searchTown;
