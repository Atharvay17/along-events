
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const event = Array.isArray(EVENTS)
  ? EVENTS.find(item =>
      (item.id && item.id === eventId) ||
      slugify(item.title) === eventId
    )
  : null;

const title = document.getElementById("event-title");
const date = document.getElementById("event-date");
const location = document.getElementById("event-location");
const description = document.getElementById("event-description");

if (!event) {
  title.textContent = "Event not found";
  date.textContent = "";
  location.textContent = "";
  description.textContent = "Please check the event link and try again.";
} else {
  document.title = event.title + " | Along Events";
  title.textContent = event.title;
  date.textContent = event.date || "";
  location.textContent = event.location || "";
  description.textContent = event.description || "";

  const albumUrl = event.albumUrl || "";

  const validAlbum = albumUrl.startsWith("https://") &&
    !albumUrl.includes("photos.google.com/");

  const albumButton = validAlbum
    ? `<a class="gallery-open-link" href="${safeText(albumUrl)}" target="_blank" rel="noopener noreferrer">OPEN EVENT ALBUM ↗</a>`
    : `<p class="gallery-note">Event photos and videos will be added soon.</p>`;

  document.getElementById("photos-content").innerHTML =
    `<div class="gallery-empty">
      <h3>Event memories</h3>
      <p>Open the shared album to view available photos and videos.</p>
      ${albumButton}
    </div>`;

  document.getElementById("videos-content").innerHTML =
    `<div class="gallery-empty">
      <h3>Event videos</h3>
      <p>Videos are available in the shared event album.</p>
      ${albumButton}
    </div>`;
}

document.querySelectorAll(".gallery-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".gallery-tab").forEach(button => {
      button.classList.toggle("active", button === tab);
    });

    document.getElementById("photos-content").hidden =
      tab.dataset.tab !== "photos";

    document.getElementById("videos-content").hidden =
      tab.dataset.tab !== "videos";
  });
});
