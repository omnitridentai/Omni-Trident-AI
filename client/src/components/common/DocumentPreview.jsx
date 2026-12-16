import { useState } from 'react';
import Modal from './Modal';

export default function DocumentPreview({ url, name, contentType, inline = false }) {
  const [open, setOpen] = useState(false);
  const image = contentType?.startsWith('image/') || url?.startsWith('data:image/');
  if (!url) return null;
  return <div className="mt-2">
    <button type="button" className="text-sm text-blue-700 underline" onClick={() => setOpen(true)}>{inline ? 'Enlarge preview' : `Preview ${name}`}</button>
    {image && <button type="button" aria-label={`Enlarge ${name}`} className="block mt-2" onClick={() => setOpen(true)}><img src={url} alt={name} className={`${inline ? 'max-h-64' : 'max-h-28'} max-w-full rounded border border-gray-200 object-contain`} /></button>}
    {inline && !image && <object data={url} type="application/pdf" className="mt-2 w-full h-72 rounded border border-gray-200" aria-label={`Preview ${name}`}><p>PDF preview is unavailable. <a href={url} download={name} className="text-blue-700 underline">Download document</a></p></object>}
    <Modal isOpen={open} onClose={() => setOpen(false)} title={name} size="xl">
      <div className="p-4">{image ? <img src={url} alt={name} className="mx-auto max-h-[70vh] max-w-full object-contain" /> : <object data={url} type="application/pdf" className="w-full h-[65vh]" aria-label={`Preview ${name}`}><p>PDF preview is unavailable. <a href={url} download={name} className="text-blue-700 underline">Download document</a></p></object>}</div>
    </Modal>
  </div>;
}
