// makes a photo smaller before I upload it.
// Phone photos can be bigger than 4.5 MB (the limit of my server on Vercel),
// and iPhone photos can be HEIC. This gives back a JPEG of max 2560px at 90% quality, about 1-2.5 MB.
// 2560px keeps the photos sharp when I open them big on a Retina screen
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const maxSize = 2560;
    const image = new Image();

    image.onload = () => {
      // I keep the same shape, only the longest side becomes 2560px (small photos stay the same)
      let width = image.width;
      let height = image.height;
      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

      // I draw the photo on a hidden canvas with the new size
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, width, height);

      URL.revokeObjectURL(image.src);

      // and turn it into a JPEG file with 90% quality
      canvas.toBlob(
        (smallImage) => {
          if (smallImage) {
            resolve(smallImage);
          } else {
            reject(new Error("The photo could not be made smaller"));
          }
        },
        "image/jpeg",
        0.9
      );
    };

    // the browser can't open this file as a photo
    image.onerror = () => {
      URL.revokeObjectURL(image.src);
      reject(new Error("The file is not a photo the browser can open"));
    };

    image.src = URL.createObjectURL(file);
  });
}

export default shrinkImage;
