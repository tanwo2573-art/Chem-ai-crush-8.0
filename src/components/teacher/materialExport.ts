export async function wordBlob(text:string) {
  const {Document,Paragraph,Packer} = await import('docx');
  const children = text.split('\n').map(line=>new Paragraph({text:line}));
  return Packer.toBlob(new Document({sections:[{children}]}));
}

export function printMaterial(text:string) {
  const page = window.open('', '_blank');
  if (!page) throw Error('Басып шығару үшін қалқымалы терезеге рұқсат беріңіз.');
  page.opener = null;
  page.document.title = 'CHEM AI CRUSH';
  const body = page.document.createElement('pre');
  body.style.cssText='font:12pt/1.5 Arial,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere';
  body.textContent = text;
  page.document.body.append(body);
  page.focus();
  page.print();
}
