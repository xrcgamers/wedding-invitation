import { db, auth } from "./firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const $ = id => document.getElementById(id);
let allGuests = [];

$("responses-login-form").addEventListener("submit", async event => {
  event.preventDefault();
  $("responses-login-message").textContent = "Signing in…";
  try {
    await signInWithEmailAndPassword(auth, $("responses-email").value.trim(), $("responses-password").value);
  } catch (error) {
    $("responses-login-message").textContent = error.message;
  }
});
onAuthStateChanged(auth, async user => {
  $("responses-login").hidden = !!user;
  $("responses-panel").hidden = !user;
  if (user) await loadResponses();
});
$("responses-sign-out").addEventListener("click", () => signOut(auth));
$("search-guests").addEventListener("input", renderRows);

async function loadResponses() {
  try {
    const snap = await getDocs(query(collection(db, "guests"), orderBy("createdAt", "desc")));
    allGuests = snap.docs.map(d => d.data());
    $("total-count").textContent = allGuests.length;
    $("yes-count").textContent = allGuests.filter(g => g.rsvp === "CONFIRMED").length;
    $("no-count").textContent = allGuests.filter(g => g.rsvp === "DECLINED").length;
    $("pending-count").textContent = allGuests.filter(g => g.rsvp === "PENDING").length;
    renderRows();
  } catch (error) {
    $("response-rows").innerHTML = `<tr><td colspan="3">${escapeHtml(error.message)}</td></tr>`;
  }
}
function renderRows() {
  const term = $("search-guests").value.trim().toLowerCase();
  const rows = allGuests.filter(g => (g.name || "").toLowerCase().includes(term));
  const tbody = $("response-rows");
  tbody.replaceChildren();
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="3" class="muted">No matching guests.</td></tr>';
    return;
  }
  rows.forEach(g => {
    const tr = document.createElement("tr");
    const name = document.createElement("td"); name.textContent = g.name;
    const response = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status ${(g.rsvp || "PENDING").toLowerCase()}`;
    badge.textContent = ({ CONFIRMED: "Accepted", DECLINED: "Declined", PENDING: "Pending" })[g.rsvp] || "Pending";
    response.append(badge);
    const date = document.createElement("td");
    date.textContent = g.respondedAt?.toDate ? g.respondedAt.toDate().toLocaleString() : "—";
    tr.append(name, response, date); tbody.append(tr);
  });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]); }
