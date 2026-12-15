
// ======================================
// ALONG EVENTS - GOOGLE DRIVE GALLERY
// ======================================

// Paste your restricted Google API key here.
const DRIVE_API_KEY = "AIzaSyBpsZ1zRpJ__tzrJkWbRCKVQZiv-7O6wQQ";

const DRIVE_API_URL =
  "https://www.googleapis.com/drive/v3/files";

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

// Find selected event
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
const eventLocation = document.getElementById("event-location");
const description = document.getElementById("event-description");

const photosContent = document.getElementById("photos-content");
const videosContent = document.getElementById("videos-content");

// ======================================
// EVENT DETAILS
// ======================================

if (!event) {
  title.textContent = "Event not found";
  date.textContent = "";
  eventLocation.textContent = "";
  description.textContent =
    "Please check the event link and try again.";

  photosContent.innerHTML = "";
  videosContent.innerHTML = "";

} else {
  document.title = event.title + " | Along Events";

  title.textContent = event.title;
  date.textContent = event.date || "";
  eventLocation.textContent = event.location || "";
  description.textContent = event.description || "";

  if (!event.driveFolderId) {
    showError("This event does not have a Google Drive folder connected.");
  } else if (
    !DRIVE_API_KEY ||
    DRIVE_API_KEY === "AIzaSyBpsZ1zRpJ__tzrJkWbRCKVQZiv-7O6wQQ"
  ) {
    showError("Google Drive API key has not been added yet.");
  } else {
    loadDriveGallery(event.driveFolderId);
  }
}

// ======================================
// LOADING AND ERROR MESSAGES
// ======================================

function showLoading() {
  const loading = `
    <div class="gallery-empty">
      <h3>Loading memories...</h3>
      <p>Please wait while we collect your event photos and videos.</p>
    </div>
  `;

  photosContent.innerHTML = loading;
  videosContent.innerHTML = loading;
}

function showError(message) {
  const error = `
    <div class="gallery-empty">
      <h3>Gallery unavailable</h3>
      <p>${safeText(message)}</p>
    </div>
  `;

  photosContent.innerHTML = error;
  videosContent.innerHTML = error;
}

// ======================================
// FETCH FILES FROM GOOGLE DRIVE
// ======================================

async function loadDriveGallery(folderId) {
  showLoading();

  try {
    let files = [];
    let nextPageToken = null;

    do {
      const query = new URLSearchParams({
        q: `'${folderId}' in parents and trashed = false`,
        key: DRIVE_API_KEY,
        pageSize: "100",
        orderBy: "name",
        fields: "nextPageToken,files(id,name,mimeType,thumbnailLink,webViewLink,size)"
      });

      if (nextPageToken) {
        query.set("pageToken", nextPageToken);
      }

      const response = await fetch(
        `${DRIVE_API_URL}?${query.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || "Unable to access Google Drive."
        );
      }

      files = files.concat(data.files || []);
      nextPageToken = data.nextPageToken || null;

    } while (nextPageToken);

    const photos = files.filter(file =>
      file.mimeType?.startsWith("image/")
    );

    const videos = files.filter(file =>
      file.mimeType?.startsWith("video/")
    );

    renderPhotos(photos);
    renderVideos(videos);

  } catch (error) {
    console.error("Along Events Drive error:", error);

    showError(
      "We couldn't load this gallery. Please check that the folder is public, the API key is correct, and the Drive API is enabled."
    );
  }
}

// ======================================
// PHOTO GALLERY
// ======================================

function renderPhotos(photos) {
  if (!photos.length) {
    photosContent.innerHTML = `
      <div class="gallery-empty">
        <h3>No photos yet</h3>
        <p>Photos from this event will appear here.</p>
      </div>
    `;
    return;
  }

  photosContent.innerHTML = `
    <div class="drive-photo-grid">
      ${photos.map(file => {
        const imageUrl =
          `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w1200`;

        const previewUrl =
          `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;

        const downloadUrl =
          `https://drive.google.com/uc?export=download&id=${encodeURIComponent(file.id)}`;

        return `
          <article class="drive-photo-card">
            <button
              class="photo-preview"
              type="button"
              data-image="${safeText(imageUrl)}"
              data-title="${safeText(file.name)}"
              aria-label="Preview ${safeText(file.name)}"
            >
              <img
                src="${safeText(imageUrl)}"
                alt="${safeText(file.name)}"
                loading="lazy"
              >
            </button>

            <div class="drive-file-info">
              <p>${safeText(file.name)}</p>

              <div class="drive-file-actions">
                <a href="${safeText(previewUrl)}"
                   target="_blank"
                   rel="noopener noreferrer">
                  VIEW
                </a>

                <a href="${safeText(downloadUrl)}"
                   target="_blank"
                   rel="noopener noreferrer">
                  DOWNLOAD
                </a>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;

  photosContent.querySelectorAll(".photo-preview")
    .forEach(button => {
      button.addEventListener("click", () => {
        openPhotoPreview(
          button.dataset.image,
          button.dataset.title
        );
      });
    });
}

// ======================================
// PHOTO PREVIEW
// ======================================

function openPhotoPreview(imageUrl, imageName) {
  const overlay = document.createElement("div");

  overlay.className = "photo-lightbox";

  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close preview">
      &times;
    </button>

    <img src="${safeText(imageUrl)}"
         alt="${safeText(imageName)}">

    <p>${safeText(imageName)}</p>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".lightbox-close")
    .addEventListener("click", () => overlay.remove());

  overlay.addEventListener("click", e => {
    if (e.target === overlay) overlay.remove();
  });
}

// ======================================
// VIDEO GALLERY
// ======================================

function renderVideos(videos) {
  if (!videos.length) {
    videosContent.innerHTML = `
      <div class="gallery-empty">
        <h3>No videos yet</h3>
        <p>Videos from this event will appear here.</p>
      </div>
    `;
    return;
  }

  videosContent.innerHTML = `
    <div class="drive-video-grid">
      ${videos.map(file => {
        const previewUrl =
          `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/preview`;

        const downloadUrl =
          `https://drive.google.com/uc?export=download&id=${encodeURIComponent(file.id)}`;

        return `
          <article class="drive-video-card">
            <div class="video-frame">
              <iframe
                src="${safeText(previewUrl)}"
                title="${safeText(file.name)}"
                loading="lazy"
                allow="autoplay; fullscreen"
                allowfullscreen
              ></iframe>
            </div>

            <div class="drive-file-info">
              <p>${safeText(file.name)}</p>

              <div class="drive-file-actions">
                <a href="${safeText(downloadUrl)}"
                   target="_blank"
                   rel="noopener noreferrer">
                  DOWNLOAD
                </a>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

// ======================================
// PHOTO / VIDEO TABS
// ======================================

document.querySelectorAll(".gallery-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".gallery-tab").forEach(button => {
      button.classList.toggle("active", button === tab);
    });

    photosContent.hidden = tab.dataset.tab !== "photos";
    videosContent.hidden = tab.dataset.tab !== "videos";
  });
});
