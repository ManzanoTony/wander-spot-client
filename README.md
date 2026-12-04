# WanderSpot

**Pin your happy places.**

WanderSpot is a map of happy places for camper travelers, inspired by Park4Night. My partner and I travel through Spain in our camper with our dog, and we kept finding wonderful spots and then forgetting where they were. So I built our own map: beaches where dogs are welcome, quiet overnight spots, lakes, viewpoints, and the places we still dream about.

This is my final project for the Ironhack Full Stack Web Development bootcamp.

- **Live app:** https://wanderspot.vercel.app
- **Backend repo:** https://github.com/ManzanoTony/wander-spot-server

## What you can do

**Without an account**
- Explore all places on a map or as a list. Hovering a card highlights its pin on the map
- Search a town or area (the map flies there) and filter by type, features and "been there / want to go"
- Switch between the normal map and satellite view
- Show where you are on the map
- Open a place: photo gallery, rating, features, description, location, directions in Google Maps, reviews
- Open the photos big in a full screen viewer (swipe, arrows or keyboard)
- Share a place (the phone's share menu, or copy the link on computers)
- Switch between light and dark mode

**With an account**
- Add a place by tapping the map, searching a town or using your location, with up to 10 photos (choose them or drag and drop)
- Edit and delete your own places
- Write one review per place (rating 1 to 5 and a comment), edit or delete it
- See all your places in "My places", on a map that fits all your pins

## Design

- Mobile first: a bottom menu on phones and iPad portrait, a top bar on bigger screens (iPad landscape and computers)
- A frosted "glass" look everywhere: see-through cards, pills and menus over a soft colorful background
- Light and dark mode, remembered in the browser, with dark map tiles at night
- Photo mosaic on big screens and a swipe carousel on phones
- Filters open as a bottom sheet on phones and as a panel next to the list on big screens
- On phones the place details have a bar with Directions and Share instead of the menu
- Going back to the home list brings you to the same spot, with the same filters
- A loader with a friendly message, and "the server is waking up" if the API takes more than 4 seconds
- Small animations: page entrance, cards appearing one by one, pins dropping on the map, "Saved" messages, page transitions. All of them turn off with the "Reduce motion" setting
- Tested for iPhone, Android, iPad (portrait and landscape) and desktop browsers

## Tech

- React 19 with Vite
- React Router 7, with private pages (`OnlyPrivate`) and pages only for logged out users (`NotLogged`)
- Axios: one service for the backend, with the token added to every request
- React Context: `AuthContext` (the logged in user), `ThemeContext` (light and dark mode) and `ToastContext` (the "Saved" messages)
- Leaflet and React Leaflet for the maps
- MapTiler map and satellite tiles (the key only works on my domains), with OpenStreetMap and Esri as backup after 3 tile errors
- Cloudinary for photos (resized in the browser before uploading, and smaller copies asked from Cloudinary for cards and galleries)
- OpenStreetMap Nominatim for the town search
- Browser features: geolocation (my location), share and clipboard (share a place), localStorage (token and theme), sessionStorage (home list position and map view)
- Plain CSS with CSS variables (no CSS framework)
- Deployed on Vercel

## Pages

| URL | Page | Access |
|---|---|---|
| / | Map and list of places, search, filters | Public |
| /places/:placeId | Details of a place, reviews | Public |
| /places/new | Add a place | Logged in |
| /places/:placeId/edit | Edit a place | Owner |
| /my-places | My places | Logged in |
| /signup, /login | Sign up, log in | Only when logged out |
| /about | About us | Public |
| /error, * | Error and page not found | Public |

## Folder structure

```
src/
  pages/       one file per page (auth/ has Login and Signup)
  components/  the pieces the pages use: PlaceMap, PlaceForm, PlaceCard, PhotoGallery, ReviewForm, Navbar, BottomNav...
  context/     auth, theme and toast contexts
  services/    the axios service that talks to the backend
  utils/       photo size, photo shrink before upload, town search
  assets/      logo, drawings and the About photo
  index.css    colors (CSS variables), font and base styles
  App.css      layout of the pages
  glass.css    the glass look and dark mode
  animations.css
```

## Run it locally

1. Clone the repo and install the packages:
   ```
   npm install
   ```
2. Create a `.env.local` file from `.env.example`:

   | Variable | What it is for |
   |---|---|
   | `VITE_SERVER_URL` | The URL of the backend, without /api (for example http://localhost:5005) |
   | `VITE_MAPTILER_KEY` | A MapTiler key for the map tiles (optional, without it the map uses OpenStreetMap) |

3. Start the app:
   ```
   npm run dev
   ```

Guiding and learning

YouTube channel https://www.youtube.com/@BroCodez (Bro Code).
https://www.w3schools.com/js/
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
Ironhack guides, materials, and teachers.
Other Ironhack fellow students.
AI use:

Claude: for debugging, concepts explanation, guiding through some logics, and animation image generation and css. 

## Author

Gregory Manzano ([ManzanoTony](https://github.com/ManzanoTony)), Ironhack Full Stack Web Development bootcamp, 2026.
