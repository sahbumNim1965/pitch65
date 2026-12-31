import { toPng } from 'html-to-image';

/**
 * Renders a DOM node (e.g. Sammelkarte or Wimpel) to a crisp PNG and shares it
 * via the native iOS/Android Web Share API (WhatsApp, Instagram, Photos, ...).
 * Falls back to downloading the PNG on desktop browsers.
 */
export async function shareElementAsPng(
  element: HTMLElement,
  fileName: string,
  title: string,
  text: string
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#07090e',
  });

  const blob = await (await fetch(dataUrl)).blob();
  const safeName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  const file = new File([blob], safeName, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title,
        text,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to download
    }
  }

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return 'downloaded';
}

export function downloadJsonFile(payload: unknown, fileName: string): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
