declare module 'pdfjs-dist/build/pdf' {
  const pdfjs: any;
  export = pdfjs;
}

declare module 'pdfjs-dist/build/pdf.worker?url' {
  const workerUrl: string;
  export default workerUrl;
}

declare module 'pdfjs-dist/legacy/build/pdf' {
  const pdfjs: any;
  export = pdfjs;
}

declare module 'pdfjs-dist/legacy/build/pdf.worker?url' {
  const workerUrl: string;
  export default workerUrl;
}

