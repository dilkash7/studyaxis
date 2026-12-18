'use client';

export async function captureFeeImageElement(element: HTMLElement): Promise<Blob> {
  const html2canvas = (await import('html2canvas')).default;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    imageTimeout: 5000,
    backgroundColor: '#ffffff',
    logging: false,
    onclone: (_clonedDoc, clonedElement) => {
      // Ensure the cloned element inside the rendering iframe is positioned at origin and fully visible
      clonedElement.style.position = 'static';
      clonedElement.style.left = '0';
      clonedElement.style.top = '0';
      clonedElement.style.visibility = 'visible';
      clonedElement.style.display = 'block';
      if (clonedElement.parentElement) {
        clonedElement.parentElement.style.position = 'static';
        clonedElement.parentElement.style.left = '0';
        clonedElement.parentElement.style.top = '0';
      }
    },
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas to Blob conversion failed'));
    }, 'image/png');
  });
}

export async function shareFeeImage(blob: Blob, title: string, url: string): Promise<boolean> {
  const file = new File([blob], 'fee-structure.png', { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title,
        text: `Fee structure for ${title} on StudyAxis:`,
        files: [file],
        url,
      });
      return true;
    } catch (err: unknown) {
      if ((err as Error)?.name !== 'AbortError') {
        console.error('Web share failed, downloading fallback:', err);
        downloadFeeBlob(blob, 'fee-structure.png');
      }
      return false;
    }
  }

  // Fallback: download the image
  downloadFeeBlob(blob, 'fee-structure.png');
  return false;
}

export function downloadFeeBlob(blob: Blob, filename = 'fee-structure.png') {
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
