// asks Cloudinary for a smaller copy of a photo, so phones load and move less.
// Cloudinary makes the smaller copy by itself when I add the size to the link:
// .../upload/photo.jpg  ->  .../upload/w_900,c_limit,q_auto,f_auto/photo.jpg
// c_limit never makes a photo bigger than the original (that would only blur it),
// q_auto picks a good quality ("auto:best" is the best one) and f_auto the lightest format for each browser
function photoSize(url, width, quality) {
  // other links (like my placeholder) stay the same
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  // if I don't say a quality, I use the normal one
  let photoQuality = "auto";
  if (quality) {
    photoQuality = quality;
  }

  return url.replace("/upload/", "/upload/w_" + width + ",c_limit,q_" + photoQuality + ",f_auto/");
}

export default photoSize;
