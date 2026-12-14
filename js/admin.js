
import { db, auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $ = (id) => document.getElementById(id);

const loginPanel = $("login-panel");
const adminPanel = $("admin-panel");

let guests = [];

// Create a WhatsApp sharing link.
function whatsappURL(name, invitationLink) {
  const message =
    `Dear ${name},\n\n` +
    `We are delighted to invite you to celebrate our special day!\n\n` +
    `Your personalised wedding invitation is ready. Please open the link below and let us know whether you will attend.\n\n` +
    `${invitationLink}\n\n` +
    `With love,\nThe Hosts`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

// Add a WhatsApp button beside the generated invitation link.
const whatsappButton = document.createElement("a");

whatsappButton.className = "text-link";
whatsappButton.textContent = "Send via WhatsApp";
whatsappButton.target = "_blank";
whatsappButton.rel = "noopener noreferrer";
whatsappButton.hidden = true;

$("copy-link").insertAdjacentElement("afterend", whatsappButton);

// ADMIN LOGIN
$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  $("login-message").textContent = "Signing in…";

  try {
    await signInWithEmailAndPassword(
      auth,
      $("admin-email").value.trim(),
      $("admin-password").value
    );

    $("login-message").textContent = "";

  } catch (error) {
    $("login-message").textContent = friendlyError(error);
  }
});

// AUTHENTICATION STATE
onAuthStateChanged(auth, async (user) => {
  loginPanel.hidden = !!user;
  adminPanel.hidden = !user;

  if (user) {
    await loadGuests();
  }
});

// ADMIN LOGOUT
$("sign-out").addEventListener("click", async () => {
  await signOut(auth);
});

// CREATE GUEST INVITATION
$("guest-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = $("guest-name").value.trim();

  if (!name) return;

  $("guest-message").textContent = "Creating invitation…";

  try {
    // Generate a unique invitation token.
    const token =
      crypto.randomUUID().replaceAll("-", "") +
      crypto.randomUUID().replaceAll("-", "");

    // Save the guest. The token is the document ID.
    await setDoc(doc(db, "guests", token), {
      name,
      rsvp: "PENDING",
      createdAt: serverTimestamp(),
      respondedAt: null
    });

    // Generate the personalised invitation URL.
    const link = new URL(
      `invite.html?id=${encodeURIComponent(token)}`,
      window.location.href
    ).href;

    $("created-link").value = link;
    $("new-link").hidden = false;

    // Prepare WhatsApp sharing.
    whatsappButton.href = whatsappURL(name, link);
    whatsappButton.hidden = false;

    $("guest-name").value = "";

    $("guest-message").textContent =
      "Invitation created successfully.";

    await loadGuests();

  } catch (error) {
    $("guest-message").textContent = friendlyError(error);
  }
});

// COPY INVITATION LINK
$("copy-link").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(
      $("created-link").value
    );

    $("copy-link").textContent = "Copied!";

    setTimeout(() => {
      $("copy-link").textContent = "Copy";
    }, 1600);

  } catch {
    $("created-link").select();

    $("guest-message").textContent =
      "Select and copy the link manually.";
  }
});

// LOAD GUESTS FROM FIRESTORE
async function loadGuests() {
  try {
    const snap = await getDocs(
      query(
        collection(db, "guests"),
        orderBy("createdAt", "desc")
      )
    );

    guests = snap.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));

    const tbody = $("guest-rows");

    tbody.replaceChildren();

    if (!guests.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="3" class="muted">
            No guests added yet.
          </td>
        </tr>
      `;
      return;
    }

    guests.forEach((guest) => {
      const tr = document.createElement("tr");

      // Guest name
      const name = document.createElement("td");
      name.textContent = guest.name;

      // RSVP status
      const status = document.createElement("td");

      const badge = document.createElement("span");

      badge.className =
        `status ${(guest.rsvp || "PENDING").toLowerCase()}`;

      badge.textContent = labelStatus(guest.rsvp);

      status.append(badge);

      // Invitation links
      const linkCell = document.createElement("td");

      const invitationLink = new URL(
        `invite.html?id=${encodeURIComponent(guest.id)}`,
        window.location.href
      ).href;

      const openLink = document.createElement("a");

      openLink.className = "text-link";
      openLink.href = invitationLink;
      openLink.textContent = "Open invitation";

      linkCell.append(openLink);

      // WhatsApp sharing link
      const shareLink = document.createElement("a");

      shareLink.className = "text-link";
      shareLink.href = whatsappURL(guest.name, invitationLink);
      shareLink.target = "_blank";
      shareLink.rel = "noopener noreferrer";
      shareLink.textContent = "WhatsApp";

      linkCell.append(document.createTextNode(" | "));
      linkCell.append(shareLink);

      tr.append(name, status, linkCell);

      tbody.append(tr);
    });

  } catch (error) {
    $("guest-rows").innerHTML = `
      <tr>
        <td colspan="3">
          ${escapeHtml(friendlyError(error))}
        </td>
      </tr>
    `;
  }
}

// HELPER FUNCTIONS
function labelStatus(value) {
  return {
    CONFIRMED: "Accepted",
    DECLINED: "Declined",
    PENDING: "Pending"
  }[value] || value || "Pending";
}

function friendlyError(error) {
  return error?.message ||
    "Something went wrong. Please try again.";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}
