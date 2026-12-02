// asks Cloudinary for a smaller copy of a photo, so phones load and move less.
// Cloudinary makes the smaller copy by itself when I add the size to the link:
// .../upload/photo.jpg  ->  .../upload/w_900,q_auto,f_auto/photo.jpg
// q_auto picks a good quality and f_auto the lightest format for each browser
function photoSize(url, width) {
  // other links (like my placeholder) stay the same
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  return url.replace("/upload/", "/upload/w_" + width + ",q_auto,f_auto/");
}

export default photoSize;
