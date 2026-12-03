// the small icons of my menus. The top bar (Navbar) and the bottom bar (BottomNav) both use them,
// so I only draw each icon once. currentColor takes the color of the text of the button

export function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6 L9 4 L15 6 L21 4 L21 18 L15 20 L9 18 L3 20 Z" />
      <path d="M9 4 L9 18 M15 6 L15 20" />
    </svg>
  );
}

export function AddIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6"
      strokeLinecap="round" aria-hidden="true">
      <path d="M12 5 L12 19 M5 12 L19 12" />
    </svg>
  );
}

// a small copy of my map pin (same shape as in PlaceMap.jsx): coral, white edge, white dot
export function PinIcon() {
  return (
    <svg className="nav-pin" viewBox="415 64 74 100" aria-hidden="true">
      <path d="M452 160 C438 140 420 124 420 100 A32 32 0 1 1 484 100 C484 124 466 140 452 160 Z"
        fill="#E5694A" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="452" cy="99" r="12" fill="#FFFFFF" />
    </svg>
  );
}

export function LoginIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4 L19 4 L19 20 L14 20" />
      <path d="M4 12 L14 12 M10 8 L14 12 L10 16" />
    </svg>
  );
}

export function SignupIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="8" r="4" />
      <path d="M3 20 C3 15 17 15 17 20" />
      <path d="M19 8 L19 14 M16 11 L22 11" />
    </svg>
  );
}

export function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 4 L5 4 L5 20 L10 20" />
      <path d="M20 12 L10 12 M16 8 L20 12 L16 16" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11 L12 17" />
      <circle cx="12" cy="7.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7 L12 13 L20 7" />
    </svg>
  );
}

// the arrow of a navigation app, for Directions
export function DirectionsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11 L21 3 L13 21 L11 13 Z" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5 L8 12 L15 19" />
    </svg>
  );
}

export function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20 L4 16 L15 5 L19 9 L8 20 Z" />
      <path d="M13 7 L17 11" />
    </svg>
  );
}

export function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7 L20 7 M9 7 L9 4 L15 4 L15 7" />
      <path d="M6 7 L7 20 L17 20 L18 7" />
      <path d="M10 11 L10 16 M14 11 L14 16" />
    </svg>
  );
}

// 3 dots with 3 lines, for the Show list button on the home page
export function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true">
      <path d="M9 6 L20 6 M9 12 L20 12 M9 18 L20 18" />
      <circle cx="4.5" cy="6" r="1" fill="currentColor" />
      <circle cx="4.5" cy="12" r="1" fill="currentColor" />
      <circle cx="4.5" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}
