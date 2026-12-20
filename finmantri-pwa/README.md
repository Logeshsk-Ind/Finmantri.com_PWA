# Finmantri PWA (frontend)

## Run
    npm install
    npm run dev

## Build
    npm run build
    npm run preview

## Structure
- src/styles/tokens.css   colours, spacing, buttons, cards, chips (from Figma)
- src/components/         PhoneFrame, TopBar, BottomNav, ScreenPending
- src/pages/              built screens (ForgotPassword so far)
- src/routes.tsx          every Figma screen, with its Figma node ID
- public/icons/           PWA icons (add the real Finmantri icons here)

## Status
Built: shell, tokens, bottom navigation, Forgot password (code only).
Placeholder: all other screens (show their Figma ID).
Open: CIBIL result screen (Q9b), real icons, real API (mock until Members 1 and 2 deliver).

## Placeholders to replace before release
- public/icons/icon-192.png and icon-512.png are placeholder "F" squares. Replace with the real Finmantri app icon.
- ForgotPassword calls are TODO comments. Connect them to Member 1's auth endpoints (send OTP, verify OTP, confirm password).
- Logo: use the transparent Finmantri logo PNG on the blue headers, inside a white rounded backdrop, as per the logo rules.
