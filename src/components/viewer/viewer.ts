/**
 * Opens the image viewer (D-79). This is the only code of the viewer that
 * comes with the page: it listens for a click on the openers and only then
 * imports `open-viewer.ts`, which brings PhotoSwipe and its CSS. The phone's
 * back button closes the viewer: opening adds an entry to the history.
 */

export interface ViewerImage {
  readonly src: string;
  readonly srcset: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string;
  readonly detail: string;
  readonly note: string;
}

export interface ViewerData {
  readonly label: string;
  readonly items: readonly ViewerImage[];
}

let ready = false;

function readData(id: string): ViewerData | null {
  const script = document.querySelector<HTMLScriptElement>(
    `script[data-viewer="${CSS.escape(id)}"]`,
  );
  if (!script) return null;
  return JSON.parse(script.textContent ?? '{}') as ViewerData;
}

/** Every opener of the page, wherever its viewer is written. */
export function setUpViewers(): void {
  if (ready) return;
  ready = true;
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const opener = target?.closest<HTMLElement>('[data-viewer-open]');
    if (!opener) return;
    const id = opener.dataset.viewerOpen ?? '';
    const data = readData(id);
    if (!data) return;
    event.preventDefault();
    const index = Number(opener.dataset.index ?? 0);
    // The CSS and the library arrive with the first opening only.
    opener.setAttribute('aria-busy', 'true');
    void import('./open-viewer')
      .then(({ openViewer }) => openViewer({ id, data, index, opener }))
      .finally(() => opener.removeAttribute('aria-busy'));
  });
}
