
import { db } from "./firebase.js";

import {
  getDoc,
  updateDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $ = (id) => document.getElementById(id);

const token = new URLSearchParams(
  window.location.search
).get("id");

let guest = null;
let isSubmitting = false;

// INITIALISE INVITATION
async function init() {
  if (!token || token.length < 40) {
    return showError("This invitation link is invalid.");
  }

  try {
    // Retrieve guest using unique invitation token.
    const snap = await getDoc(
      doc(db, "guests", token)
    );

    if (!snap.exists()) {
      return showError(
        "We couldn't find this invitation. Please contact the hosts."
      );
    }

    guest = {
      id: snap.id,
      ...snap.data()
    };

    // Display personalised guest name.
    $("guest-name").textContent = guest.name;

    // Check whether guest has already responded.
    if (guest.rsvp !== "PENDING") {
      $("rsvp-actions").hidden = true;

      $("rsvp-message").textContent =
        guest.rsvp === "CONFIRMED"
          ? "Thank you. Your attendance has been confirmed."
          : "Your response has been recorded. Thank you.";
    }

    // RSVP BUTTONS
    $("yes-button").addEventListener("click", () => {
      respond("CONFIRMED");
    });

    $("no-button").addEventListener("click", () => {
      respond("DECLINED");
    });

  } catch (error) {
  if (error.code === "permission-denied") {
    showError(
      "This invitation link has already been used or is no longer available. Please contact the hosts if you need assistance."
    );
  } else {
    showError(
      "We couldn't load this invitation. Please try again later."
    );
  }

  console.error(error);
}
}

// SAVE RSVP RESPONSE
async function respond(value) {
  if (
    !guest ||
    isSubmitting ||
    guest.rsvp !== "PENDING"
  ) {
    return;
  }

  isSubmitting = true;

  $("yes-button").disabled = true;
  $("no-button").disabled = true;

  $("rsvp-message").textContent =
    "Saving your response…";

  try {
    await updateDoc(
      doc(db, "guests", guest.id),
      {
        rsvp: value,
        respondedAt: serverTimestamp()
      }
    );

    // Update local guest state.
    guest.rsvp = value;

    // Hide response buttons.
    $("rsvp-actions").hidden = true;

    $("rsvp-message").textContent =
      value === "CONFIRMED"
        ? "Thank you. Your attendance has been confirmed."
        : "Thank you for letting us know. Your response has been recorded.";

  } catch (error) {
    // Allow retry if saving fails.
    $("yes-button").disabled = false;
    $("no-button").disabled = false;

    $("rsvp-message").textContent =
      "We couldn't save your response. Please try again.";

    console.error(error);

  } finally {
    isSubmitting = false;
  }
}

// DISPLAY INVITATION ERRORS
function showError(message) {
  $("guest-name").textContent = "Guest";

  $("rsvp-actions").hidden = true;

  $("rsvp-message").textContent = message;
}

// START
init();
