// Utility to manage background image across pages
export const initBackgroundImage = () => {
  const savedBg = localStorage.getItem('app_bg_image');
  if (savedBg) {
    document.documentElement.style.setProperty('--bg-custom-image', `url("${savedBg}")`);
    return;
  }

  // Scan eager Vite assets if any image exists
  const assetImages = import.meta.glob('../assets/*.{jpg,jpeg,png,webp,avif}', { eager: true });
  const assetPaths = Object.values(assetImages);
  if (assetPaths.length > 0 && assetPaths[0]?.default) {
    document.documentElement.style.setProperty('--bg-custom-image', `url("${assetPaths[0].default}")`);
    return;
  }

  // Default fallback to public background.jpg / background.png
  document.documentElement.style.setProperty('--bg-custom-image', `url('/background.jpg')`);
};

export const setCustomBackground = (dataUrl) => {
  try {
    localStorage.setItem('app_bg_image', dataUrl);
    document.documentElement.style.setProperty('--bg-custom-image', `url("${dataUrl}")`);
  } catch (err) {
    console.warn('Storage limit reached, applying to current session only:', err);
    document.documentElement.style.setProperty('--bg-custom-image', `url("${dataUrl}")`);
  }
};

export const resetBackground = () => {
  localStorage.removeItem('app_bg_image');
  initBackgroundImage();
};
