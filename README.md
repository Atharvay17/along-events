# Along Events — free starter website

A responsive, dark editorial event-gallery landing page for **Along Events**.

## What this version does
- Displays a branded homepage and event cards.
- Each event opens its Google Photos shared album.
- Works on phones and desktops.
- Can be hosted free as a static site on GitHub Pages.

## Important limitation
This is the **zero-hosting-cost starter**. Photos and videos are not uploaded to this website. The gallery button opens the event's Google Photos album. It does not yet provide an integrated custom photo viewer, direct original-file downloads, or automatic iPhone uploads. Google account storage is shared across Google Photos, Drive and Gmail, so 10–30 GB events will exceed the standard free 15 GB allowance unless you free space or use another storage arrangement.

## Add an event
1. Create an album in Google Photos.
2. Turn on link sharing and copy the album link.
3. Open `events.js`.
4. Replace one sample event's title, date, location, description and `albumUrl`.
5. Optionally add a public cover image URL in `coverImage`.
6. Save and publish the updated files.

Example:
```js
{
  title: "Along Monsoon Meetup",
  date: "20 DEC 2026",
  location: "MUMBAI",
  category: "COMMUNITY",
  description: "A day full of new faces and good memories.",
  coverImage: "",
  albumUrl: "PASTE_YOUR_GOOGLE_PHOTOS_SHARED_ALBUM_LINK",
  status: "LIVE"
}
```

## Publish free with GitHub Pages
1. Sign in or create an account at https://github.com/.
2. Create a new **public** repository named `along-events`.
3. Upload all files in this folder to the repository root (not the ZIP itself).
4. Open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**.
6. Select `main` and `/ (root)`, then Save.
7. GitHub will provide a public website URL after deployment.

## iPhone upload workflow for this starter
1. Install Google Photos on the iPhone.
2. Enable Backup and choose Original quality.
3. Enable mobile-data backup if you want uploads away from Wi-Fi; be aware this can consume substantial mobile data.
4. Keep Google Photos open and the iPhone charging during large uploads. iOS may pause background uploads, so instant upload after every recording cannot be guaranteed.
5. Add the uploaded media to the event album and share that album link in `events.js`.

## Before sharing
Anyone with the Google Photos album link may be able to view its contents. Only add photos/videos you have permission to share. Test the link in a private/incognito browser before distributing the QR code.
