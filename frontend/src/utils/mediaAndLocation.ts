'use client';

export interface GeoCoordinates {
  lat: number;
  lng: number;
  source: 'EXIF_PHOTO' | 'LIVE_GPS' | 'FALLBACK';
}

/**
 * Compresses an uploaded/captured image file using HTML5 Canvas so localStorage
 * and rendering stay ultra-fast (~80-150KB instead of 5-12MB raw camera files).
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1024,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(objectUrl);
        resolve(compressedDataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Fallback to FileReader if image decode fails (e.g. non-standard format)
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Lightweight zero-dependency EXIF GPS extractor for JPEG photos.
 * Reads the first 128KB of the file to extract GPSLatitude & GPSLongitude.
 */
export async function extractExifGps(file: File): Promise<{ lat: number; lng: number } | null> {
  try {
    const slice = file.slice(0, 131072);
    const buffer = await slice.arrayBuffer();
    const view = new DataView(buffer);

    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return null; // Not a JPEG
    }

    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        // APP1 Exif header
        if (offset + 8 >= view.byteLength) return null;
        const exifHeader =
          String.fromCharCode(
            view.getUint8(offset + 2),
            view.getUint8(offset + 3),
            view.getUint8(offset + 4),
            view.getUint8(offset + 5)
          );
        if (exifHeader !== 'Exif') return null;

        const tiffStart = offset + 8;
        const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
        const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
        const ifd0Start = tiffStart + firstIfdOffset;

        if (ifd0Start + 2 > view.byteLength) return null;
        const entries = view.getUint16(ifd0Start, littleEndian);

        let gpsIfdOffset = -1;
        for (let i = 0; i < entries; i++) {
          const entryOffset = ifd0Start + 2 + i * 12;
          if (entryOffset + 12 > view.byteLength) break;
          const tag = view.getUint16(entryOffset, littleEndian);
          if (tag === 0x8825) {
            gpsIfdOffset = tiffStart + view.getUint32(entryOffset + 8, littleEndian);
            break;
          }
        }

        if (gpsIfdOffset === -1 || gpsIfdOffset + 2 > view.byteLength) return null;

        const gpsEntries = view.getUint16(gpsIfdOffset, littleEndian);
        let latRef = 'N';
        let lngRef = 'E';
        let latDms: number[] | null = null;
        let lngDms: number[] | null = null;

        const readRational = (valOffset: number): number => {
          if (valOffset + 8 > view.byteLength) return 0;
          const num = view.getUint32(valOffset, littleEndian);
          const den = view.getUint32(valOffset + 4, littleEndian);
          return den === 0 ? 0 : num / den;
        };

        const readDms = (entryOffset: number): number[] => {
          const ptr = tiffStart + view.getUint32(entryOffset + 8, littleEndian);
          return [readRational(ptr), readRational(ptr + 8), readRational(ptr + 16)];
        };

        for (let i = 0; i < gpsEntries; i++) {
          const entryOffset = gpsIfdOffset + 2 + i * 12;
          if (entryOffset + 12 > view.byteLength) break;
          const tag = view.getUint16(entryOffset, littleEndian);
          if (tag === 1) {
            latRef = String.fromCharCode(view.getUint8(entryOffset + 8));
          } else if (tag === 2) {
            latDms = readDms(entryOffset);
          } else if (tag === 3) {
            lngRef = String.fromCharCode(view.getUint8(entryOffset + 8));
          } else if (tag === 4) {
            lngDms = readDms(entryOffset);
          }
        }

        if (latDms && lngDms) {
          let lat = latDms[0] + latDms[1] / 60 + latDms[2] / 3600;
          let lng = lngDms[0] + lngDms[1] / 60 + lngDms[2] / 3600;
          if (latRef === 'S') lat = -lat;
          if (lngRef === 'W') lng = -lng;
          if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
            return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
          }
        }
        return null;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        if (offset + 2 > view.byteLength) break;
        const size = view.getUint16(offset, false);
        offset += size;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Gets live browser GPS with fast high-accuracy attempt and network fallback.
 */
export async function getLiveBrowserLocation(): Promise<{ lat: number; lng: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return null;

  const attempt = (highAccuracy: boolean, timeout: number) =>
    new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          }),
        (err) => reject(err),
        { enableHighAccuracy: highAccuracy, timeout, maximumAge: 30000 }
      );
    });

  try {
    return await attempt(true, 4500);
  } catch {
    try {
      return await attempt(false, 4000);
    } catch {
      return null;
    }
  }
}

/**
 * Reverse geocodes coordinates using free OpenStreetMap Nominatim (no API key required)
 * with a fast 3-second abort timeout.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error('Geocode failed');
    const data = await res.json();
    if (data?.display_name) {
      return data.display_name;
    }
  } catch {
    clearTimeout(timer);
  }
  return `GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
}
