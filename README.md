# Wedding Invitation System

A small, static wedding invitation website using HTML, CSS, JavaScript and Firebase Firestore.

## Files
- `index.html` — administrator sign-in and guest/link creation
- `invite.html` — guest's personalised invitation and RSVP
- `responses.html` — administrator response summary
- `assets/images/couple.webp` — the couple's supplied photograph

## Before using it
This project is the frontend starter. It needs a Firebase project before guest records can be stored or shared between devices.

### 1. Create Firebase project
1. Open https://console.firebase.google.com and create a project.
2. Add a Web app.
3. Copy the Firebase web configuration into `js/firebase.js`.
4. Create a Firestore database.
5. In Authentication, enable Email/Password.
6. Create the administrator user in Authentication.
7. Copy the administrator user's UID and replace `REPLACE_WITH_ADMIN_AUTH_UID` in `firestore.rules`.
8. Publish the rules in Firestore > Rules.

### 2. Important Firestore rules note
The public invitation page needs to look up one guest using a long random token. The rules allow document reads (`get`) but not public collection listing. The admin UID is explicitly allowlisted for listing and managing guests. Keep the admin UID replacement accurate.

### 3. Deploy free
You can publish the folder with GitHub Pages:
1. Create a GitHub repository and upload the contents of this folder.
2. In repository Settings > Pages, select Deploy from a branch, choose `main` and `/ (root)`.
3. Save. Your website will be available at the GitHub Pages URL.

Alternatively, Cloudflare Pages can deploy the same static folder.

## Event details
The couple's names, date, time and venue are intentionally placeholders in `invite.html`. Replace the text inside the corresponding `data-placeholder` elements when the details are ready.

## Current limitations
- No email, WhatsApp or SMS sending is included. The admin copies each generated link and shares it manually.
- The response page loads when opened; it is not a live real-time listener yet.
- RSVP can be changed by anyone holding the guest's unique link. Keep each link private.
- The random invitation token is generated in the browser and is intentionally long and unguessable.
