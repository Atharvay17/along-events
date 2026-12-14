const grid = document.getElementById("event-grid");
document.getElementById("year").textContent = new Date().getFullYear();

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderEvents() {
  if (!Array.isArray(EVENTS) || EVENTS.length === 0) {
    grid.innerHTML = '<div class="empty">New event galleries will appear here.</div>';
    return;
  }
  grid.innerHTML = EVENTS.map(event => {
    const image = event.coverImage
      ? `<img src="${safeText(event.coverImage)}" alt="${safeText(event.title)}" loading="lazy">`
      : `<div class="placeholder">Along</div>`;
    const url = (event.albumUrl || "").startsWith("https://") ? event.albumUrl : "https://photos.google.com/";
    return `<article class="event-card">
      <div class="event-image">${image}<span class="event-tag">${safeText(event.category || "EVENT")}</span></div>
      <div class="event-info">
        <div class="event-date">${safeText(event.date)} · ${safeText(event.location)}</div>
        <h3>${safeText(event.title)}</h3>
        <p>${safeText(event.description)}</p>
        <div class="event-actions"><a href="${safeText(url)}" target="_blank" rel="noopener noreferrer">OPEN GALLERY ↗</a><a href="${safeText(url)}" target="_blank" rel="noopener noreferrer">VIEW ALBUM</a></div>
      </div>
    </article>`;
  }).join("");
}
renderEvents();
