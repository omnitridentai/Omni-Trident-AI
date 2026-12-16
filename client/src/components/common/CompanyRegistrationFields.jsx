import { useRef, useState } from 'react';
import { FILE_LIMIT, FILE_TYPES, PAYMENT_FILE_TYPES } from '../../utils/companyDetails';
import DocumentPreview from './DocumentPreview';

const FISCAL_YEARS = Array.from({ length: 19 }, (_, index) => {
  const start = 2083 - index;
  return `${start}/${String(start + 1).slice(-2)}`;
});

export const FileInput = ({ label, id, value, error, onChange, onError, onBusy, allowImages = false, required = true }) => {
  const [reading, setReading] = useState(false);
  const inputRef = useRef(null);
  const selectFile = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!(allowImages ? PAYMENT_FILE_TYPES : FILE_TYPES).includes(file.type) || file.size > FILE_LIMIT || file.size === 0) {
      onChange(null);
      onError(allowImages ? 'Choose a PDF, JPG or PNG payment proof up to 500 KB.' : 'Choose a PDF file up to 500 KB.');
      event.target.value = '';
      return;
    }
    setReading(true);
    onBusy(1);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read file. Please select it again.'));
        reader.readAsDataURL(file);
      });
      onChange({ name: file.name, dataUrl });
      onError('');
    } catch (err) { onChange(null); onError(err.message); }
    finally { setReading(false); onBusy(-1); }
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="form-label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input ref={inputRef} id={id} type="file" accept={allowImages ? '.pdf,.jpg,.jpeg,.png' : '.pdf'} onChange={selectFile} disabled={reading}
        aria-invalid={Boolean(error)} aria-describedby={`${id}-size${error ? ` ${id}-error` : ''}`}
        className="block w-full min-w-0 text-xs text-gray-600 file:mr-2 file:rounded file:border-0 file:bg-blue-50 file:p-2 file:text-blue-700" />
      <p id={`${id}-size`} className="text-xs text-gray-500 mt-1">{allowImages ? 'PDF, JPG or PNG' : 'PDF only'}. Maximum file size: {FILE_LIMIT / 1024} KB.</p>
      {value && <div className="flex items-center gap-2 mt-1"><span className="text-xs text-gray-500 break-all">{value.name}</span><button type="button" className="text-xs text-red-600" onClick={() => { onChange(null); inputRef.current.value = ''; }}>Remove</button></div>}
      {value && <DocumentPreview url={value.dataUrl} name={value.name} />}
      {reading && <p className="text-xs text-gray-500">Reading file…</p>}
      {error && <p id={`${id}-error`} className="form-error">{error}</p>}
    </div>
  );
};

export const CompanyCertificates = ({ form, errors, setForm, setErrors, onBusy }) => (
  <div className="sm:col-span-2 space-y-4">
    <p className="text-xs text-gray-500">Certificates and reports: PDF only, up to 500 KB per file.</p>
    <FileInput id="companyRegistration" label="Upload Company Registration Certificate" value={form.companyRegistration} error={errors.companyRegistration} onBusy={onBusy}
      onChange={(file) => setForm((f) => ({ ...f, companyRegistration: file }))}
      onError={(error) => setErrors((v) => ({ ...v, companyRegistration: error }))} />
    {[
      ['panNumber', 'PAN Number', 'panCertificate', 'Upload PAN', true],
      ['vatNumber', 'VAT Number', 'vatCertificate', 'Upload VAT Certificate', true],
      ['eximCode', 'EXIM Number (Optional)', 'eximCertificate', 'Upload EXIM Certificate (Optional)', false],
    ].map(([name, label, fileKey, fileLabel, required]) => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" key={name}>
        <div>
          <label htmlFor={name} className="form-label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
          <input id={name} name={name} value={form[name]} inputMode="numeric" maxLength={name === 'eximCode' ? 30 : 9}
            className="form-input" placeholder={name === 'eximCode' ? 'EXIM code' : '9-digit number'} aria-invalid={Boolean(errors[name])}
            onChange={(e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setErrors((v) => ({ ...v, [name]: '' })); }} />
          {errors[name] && <p className="form-error">{errors[name]}</p>}
        </div>
        <FileInput id={fileKey} label={fileLabel} required={required} value={form[fileKey]} error={errors[fileKey]} onBusy={onBusy}
          onChange={(file) => setForm((f) => ({ ...f, [fileKey]: file }))}
          onError={(error) => setErrors((v) => ({ ...v, [fileKey]: error }))} />
      </div>
    ))}
  </div>
);

export const TurnoverFields = ({ form, errors, setForm, setErrors, onBusy }) => {
  const update = (index, field, value) => {
    setForm((f) => ({ ...f, annualTurnover: f.annualTurnover.map((row, i) => i === index ? { ...row, [field]: value } : row) }));
    setErrors((e) => ({ ...e, [`annualTurnover.${index}.${field}`]: '' }));
  };
  return (
    <section className="sm:col-span-2 min-w-0" aria-labelledby="turnover-heading">
      <h3 id="turnover-heading" className="font-semibold text-gray-900 mb-3">Turnover in last 3 years<span className="text-red-500 ml-0.5">*</span></h3>
      <p className="text-xs text-gray-500 mb-3">Complete all three rows and upload an audit report for each year.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead><tr className="bg-blue-50 text-left">{['Fiscal Year (B.S.)', 'Turnover (NPR in Cr.)', 'Tax Audit', 'Upload audit report'].map((title) => <th key={title} scope="col" className="p-2 font-medium">{title}</th>)}</tr></thead>
          <tbody>{form.annualTurnover.map((row, index) => (
            <tr key={index} className="border-b border-gray-100 align-top">
              {['year', 'turnover', 'taxAudit'].map((field) => (
                <td key={field} className="p-2">
                  {field === 'taxAudit' ? <select className="form-input min-w-[104px]" aria-label={`Tax audit, row ${index + 1}`} value={row.taxAudit} onChange={(e) => update(index, field, e.target.value)}><option value="">Select…</option><option>Yes</option><option>No</option></select>
                    : field === 'year' ? <select className="form-input min-w-[128px]" aria-label={`Fiscal year, row ${index + 1}`} value={row.year} onChange={(e) => update(index, field, e.target.value)}><option value="">Select year…</option>{[...new Set([...FISCAL_YEARS, row.year].filter(Boolean))].map((year) => <option key={year} value={year} disabled={form.annualTurnover.some((r, i) => i !== index && r.year === year)}>{year}</option>)}</select>
                      : <input className="form-input" aria-label={`Turnover (NPR in Cr.), row ${index + 1}`} inputMode="decimal" value={row.turnover} placeholder="0.00" onChange={(e) => update(index, field, e.target.value)} />}
                  {errors[`annualTurnover.${index}.${field}`] && <p className="form-error">{errors[`annualTurnover.${index}.${field}`]}</p>}
                </td>
              ))}
              <td className="p-2 max-w-[220px]"><FileInput id={`audit-report-${index}`} label={`Audit report, row ${index + 1}`} value={row.auditReport} error={errors[`annualTurnover.${index}.auditReport`]} onBusy={onBusy} onChange={(file) => update(index, 'auditReport', file)} onError={(error) => setErrors((e) => ({ ...e, [`annualTurnover.${index}.auditReport`]: error }))} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
};
