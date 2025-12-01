import { useCallback, useState } from 'react';
import { useResizeObserver } from '@wojtekmaj/react-hooks';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import './Sample.css';

import type { PDFDocumentProxy } from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const options = {
  cMapUrl: '/cmaps/',
  standardFontDataUrl: '/standard_fonts/',
  wasmUrl: '/wasm/',
};

const resizeObserverOptions = {};

const maxWidth = 800;

type PDFFile = string | File | null;

export default function Sample() {
  // Get PDF filename from URL params, default to examples.pdf
  const searchParams = new URLSearchParams(window.location.search);
  const pdfParam = searchParams.get('pdf') || 'examples.pdf';
  const pdfPath = `/static/${pdfParam}`;

  const [numPages, setNumPages] = useState<number>();
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>();

  const onResize = useCallback<ResizeObserverCallback>((entries) => {
    const [entry] = entries;

    if (entry) {
      setContainerWidth(entry.contentRect.width);
    }
  }, []);

  useResizeObserver(containerRef, resizeObserverOptions, onResize);

  function onDocumentLoadSuccess({ numPages: nextNumPages }: PDFDocumentProxy): void {
    setNumPages(nextNumPages);
  }

const pdfFiles = import.meta.glob('./static/*.pdf');
  const pdfList = Object.keys(pdfFiles).map((file) => file.split('/').pop() || '');

  return (
    <div className="Example">
      <header>
        <h1>react-pdf sample page</h1>
        <p>Viewing: {pdfParam}</p>
        <nav className="Example__nav">
          {pdfList.map((fileName) => (
            <a
              key={fileName}
              href={`?pdf=${fileName}`}
              className={pdfParam === fileName ? 'active' : ''}
            >
              {fileName}
            </a>
          ))}
        </nav>
      </header>
      <div className="Example__container">
        <div className="Example__container__document" ref={setContainerRef}>
          <Document file={pdfPath} onLoadSuccess={onDocumentLoadSuccess} options={options}>
            {Array.from(new Array(numPages), (_el, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                width={containerWidth ? Math.min(containerWidth, maxWidth) : maxWidth}
              />
            ))}
          </Document>
        </div>
      </div>
    </div>
  );
}
