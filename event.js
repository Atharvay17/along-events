
// ======================================
// ALONG EVENTS - OPTIMIZED DRIVE GALLERY
// ======================================

(() => {
  "use strict";

  const DRIVE_API_KEY = "AIzaSyBpsZ1zRpJ__tzrJkWbRCKVQZiv-7O6wQQ";
  const DRIVE_API_URL =
    "https://www.googleapis.com/drive/v3/files";

  const PAGE_SIZE = 20;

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

  const event = typeof EVENTS !== "undefined" &&
    Array.isArray(EVENTS)
    ? EVENTS.find(item =>
        item.id === eventId ||
        slugify(item.title) === eventId
      )
    : null;

  const title = document.getElementById("event-title");
  const date = document.getElementById("event-date");
  const eventLocation = document.getElementById("event-location");
  const description = document.getElementById("event-description");

  const photosContent = document.getElementById("photos-content");
  const videosContent = document.getElementById("videos-content");

  let allPhotos = [];
  let allVideos = [];

  let visiblePhotos = PAGE_SIZE;
  let visibleVideos = PAGE_SIZE;

  // ======================================
  // LOADING AND ERROR STATES
  // ======================================

  function showLoading() {
    const loading = `
      <div class="gallery-empty">
        <h3>Loading memories...</h3>
        <p>Collecting your event photos and videos.</p>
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
  // GOOGLE DRIVE FILES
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

      allPhotos = files.filter(file =>
        file.mimeType?.startsWith("image/")
      );

      allVideos = files.filter(file =>
        file.mimeType?.startsWith("video/")
      );

      updateCounters();
      renderPhotos();
      renderVideos();

      if (!allPhotos.length && allVideos.length) {
        selectTab("videos");
      }

    } catch (error) {
      console.error("Along Events:", error);

      showError(
        "Unable to load the gallery. Please check the Google Drive folder permissions and API configuration."
      );
    }
  }

  // ======================================
  // MEDIA URLS
  // ======================================

  function thumbnailUrl(file, width = 600) {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w${width}`;
  }

  function downloadUrl(file) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(file.id)}`;
  }

  function previewUrl(file) {
    return `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/preview`;
  }

  // ======================================
  // MEDIA COUNTERS
  // ======================================

  function updateCounters() {
    document.querySelectorAll(".gallery-tab").forEach(tab => {
      if (tab.dataset.tab === "photos") {
        tab.textContent = `Photos (${allPhotos.length})`;
      }

      if (tab.dataset.tab === "videos") {
        tab.textContent = `Videos (${allVideos.length})`;
      }
    });
  }

  // ======================================
  // PHOTO GALLERY
  // ======================================

  function renderPhotos() {
    if (!allPhotos.length) {
      photosContent.innerHTML = `
        <div class="gallery-empty">
          <h3>No photos yet</h3>
          <p>Photos from this event will appear here.</p>
        </div>
      `;
      return;
    }

    const files = allPhotos.slice(0, visiblePhotos);

    photosContent.innerHTML = `
      <div class="drive-photo-grid">
        ${files.map(file => `
          <article class="drive-photo-card">

            <button class="photo-preview"
                    type="button"
                    data-file-id="${safeText(file.id)}"
                    aria-label="Preview ${safeText(file.name)}">

              <img
                src="${safeText(thumbnailUrl(file))}"
                alt="${safeText(file.name)}"
                loading="lazy"
                decoding="async"
              >

            </button>

            <div class="drive-file-info">
              <p>${safeText(file.name)}</p>

              <div class="drive-file-actions">
                <a href="${safeText(downloadUrl(file))}"
                   target="_blank"
                   rel="noopener noreferrer">
                  DOWNLOAD
                </a>
              </div>
            </div>

          </article>
        `).join("")}
      </div>

      ${loadMoreMarkup(
        files.length,
        allPhotos.length,
        "photos"
      )}
    `;

    photosContent.querySelectorAll(".photo-preview")
      .forEach(button => {
        button.addEventListener("click", () => {
          const file = allPhotos.find(
            item => item.id === button.dataset.fileId
          );

          if (file) openPreview(file, "photo");
        });
      });

    setupThumbnailFallbacks(photosContent);
    setupLoadMore(photosContent, "photos");
  }

  // ======================================
  // VIDEO GALLERY
  // ======================================

  function renderVideos() {
    if (!allVideos.length) {
      videosContent.innerHTML = `
        <div class="gallery-empty">
          <h3>No videos yet</h3>
          <p>Videos from this event will appear here.</p>
        </div>
      `;
      return;
    }

    const files = allVideos.slice(0, visibleVideos);

    videosContent.innerHTML = `
      <div class="drive-video-grid">

        ${files.map(file => `
          <article class="drive-video-card">

            <button
              class="video-thumbnail"
              type="button"
              data-file-id="${safeText(file.id)}"
              aria-label="Play ${safeText(file.name)}">

              <img
                src="${safeText(thumbnailUrl(file))}"
                alt="${safeText(file.name)}"
                loading="lazy"
                decoding="async"
              >

              <span class="video-play-icon"
                    aria-hidden="true">
                &#9654;
              </span>

              <span class="video-badge">VIDEO</span>

            </button>

            <div class="drive-file-info">

              <p>${safeText(file.name)}</p>

              <div class="drive-file-actions">

                <a href="${safeText(downloadUrl(file))}"
                   target="_blank"
                   rel="noopener noreferrer">
                  DOWNLOAD
                </a>

              </div>
            </div>

          </article>
        `).join("")}

      </div>

      ${loadMoreMarkup(
        files.length,
        allVideos.length,
        "videos"
      )}
    `;

    videosContent.querySelectorAll(".video-thumbnail")
      .forEach(button => {
        button.addEventListener("click", () => {
          const file = allVideos.find(
            item => item.id === button.dataset.fileId
          );

          if (file) openPreview(file, "video");
        });
      });

    setupThumbnailFallbacks(videosContent);
    setupLoadMore(videosContent, "videos");
  }

  // ======================================
  // THUMBNAIL FALLBACK
  // ======================================

  function setupThumbnailFallbacks(container) {
    container.querySelectorAll("img").forEach(img => {
      const fallback = () => {
        img.style.visibility = "hidden";
      };

      img.addEventListener("error", fallback, { once: true });

      if (img.complete && img.naturalWidth === 0) {
        fallback();
      }
    });
  }

  // ======================================
  // LOAD MORE
  // ======================================

  function loadMoreMarkup(visible, total, type) {
    return `
      <div class="gallery-pagination">

        <p>Showing ${visible} of ${total} ${type}</p>

        ${visible < total ? `
          <button
            type="button"
            class="load-more-btn">
            LOAD MORE ${type.toUpperCase()}
          </button>
        ` : ""}

      </div>
    `;
  }

  function setupLoadMore(container, type) {
    const button = container.querySelector(".load-more-btn");

    if (!button) return;

    button.addEventListener("click", () => {
      const previousCount = type === "photos"
        ? visiblePhotos
        : visibleVideos;

      if (type === "photos") {
        visiblePhotos += PAGE_SIZE;
        renderPhotos();
      } else {
        visibleVideos += PAGE_SIZE;
        renderVideos();
      }

      const cards = container.querySelectorAll(
        ".drive-photo-card, .drive-video-card"
      );

      cards[previousCount]?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  }

  // ======================================
  // FULL SCREEN MEDIA PREVIEW
  // ======================================

  function openPreview(file, type) {
    const overlay = document.createElement("div");

    overlay.className = "media-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", file.name);

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    overlay.innerHTML = `

      <button
        type="button"
        class="media-close"
        aria-label="Close preview">
        &times;
      </button>

      <div class="media-preview-content">

        ${type === "video" ? `

          <video
  class="along-video-player"
  src="${safeText(
    DRIVE_API_URL + "/" +
    encodeURIComponent(file.id) +
    "?alt=media&key=" +
    encodeURIComponent(DRIVE_API_KEY)
  )}"
  controls
  playsinline
  preload="metadata">
</video>
        ` : `

          <img
            src="${safeText(thumbnailUrl(file, 1600))}"
            alt="${safeText(file.name)}">

        `}

      </div>

      <div class="media-preview-info">

        <p>${safeText(file.name)}</p>

        <div class="drive-file-actions">

          <a href="${safeText(downloadUrl(file))}"
             target="_blank"
             rel="noopener noreferrer">
            DOWNLOAD ORIGINAL
          </a>

          <a href="https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view"
             target="_blank"
             rel="noopener noreferrer">
            OPEN IN DRIVE
          </a>

        </div>

      </div>
    `;

    document.body.appendChild(overlay);
    const videoPlayer = overlay.querySelector(
  ".along-video-player"
);

if (videoPlayer) {
  let fallbackUsed = false;

  const useFallback = () => {
    if (fallbackUsed) return;
    fallbackUsed = true;

    const iframe = document.createElement("iframe");

    iframe.src = previewUrl(file);
    iframe.title = file.name;
    iframe.allow = "autoplay; fullscreen";
    iframe.allowFullscreen = true;

    videoPlayer.replaceWith(iframe);
  };

  videoPlayer.addEventListener("error", useFallback);

  if (videoPlayer.error) useFallback();
}
    document.body.style.overflow = "hidden";

    function closePreview() {
      overlay.remove();
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
      previousFocus?.focus();
    }

    function handleEscape(e) {
      if (e.key === "Escape") closePreview();
    }

    const closeButton = overlay.querySelector(".media-close");

    closeButton.addEventListener("click", closePreview);
    closeButton.focus();

    overlay.addEventListener("click", e => {
      if (e.target === overlay) closePreview();
    });

    document.addEventListener("keydown", handleEscape);
  }

  // ======================================
  // PHOTOS AND VIDEOS TABS
  // ======================================

  function selectTab(type) {
    document.querySelectorAll(".gallery-tab").forEach(tab => {
      const active = tab.dataset.tab === type;

      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    photosContent.hidden = type !== "photos";
    videosContent.hidden = type !== "videos";
  }

  document.querySelectorAll(".gallery-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      selectTab(tab.dataset.tab);
    });
  });

  selectTab("photos");

  // ======================================
  // INITIALIZE EVENT
  // ======================================

  if (!event) {
    title.textContent = "Event not found";
    date.textContent = "";
    eventLocation.textContent = "";
    description.textContent = "Please check the event link.";

    showError("This event could not be found.");
    return;
  }

  document.title = event.title + " | Along Events";

  title.textContent = event.title;
  // Set individual event cover image

const eventHero = document.getElementById("event-hero");

if (eventHero && event.coverImage) {
  eventHero.style.backgroundImage =
    `url("${event.coverImage}")`;
}
  date.textContent = event.date || "";
  eventLocation.textContent = event.location || "";
  description.textContent = event.description || "";

  if (!event.driveFolderId) {
    showError("No Google Drive folder is connected.");
} else if (
    !DRIVE_API_KEY ||
    DRIVE_API_KEY === "PASTE_YOUR_API_KEY_HERE"
) {
    showError("Google Drive API key has not been added yet.");
  } else {
    loadDriveGallery(event.driveFolderId);
  }

})();
