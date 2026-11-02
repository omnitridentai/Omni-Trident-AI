import esewaQr from '../../../Img/QR/E SEWA QR HAMS BILLING.png';
import nabilQr from '../../../Img/QR/PHOTO-2026-10-30-16-12-49.jpg';
import bankQr from '../../../Img/QR/HOSPITAL FOR ADVANCED MEDICINE AND SURGERY LTD_default_terminal__Qr_4.39_5.98_page_1.png';
import { FileInput } from './CompanyRegistrationFields';
import esewaLogo from '../../assets/payments/esewa.webp';
import connectIpsLogo from '../../assets/payments/connectips.png';
import bankLogo from '../../assets/payments/nepal-sbi.png';

export const PAYMENT_METHODS = [
  { id: 'ESEWA', label: 'eSewa', caption: 'eSewa wallet', logo: esewaLogo, logoAlt: 'eSewa', qr: esewaQr },
  { id: 'CONNECT_IPS', label: 'connectIPS', caption: 'Nabil CorporatePay QR', logo: connectIpsLogo, logoAlt: 'connectIPS', qr: nabilQr },
  { id: 'BANKING', label: 'Banking', caption: 'SBI Bank · Fonepay QR', logo: bankLogo, logoAlt: 'Nepal SBI Bank', qr: bankQr },
];

export default function RegistrationPayment({ form, setForm, errors, setErrors, onBusy }) {
  const selected = PAYMENT_METHODS.find((m) => m.id === form.paymentMethod);
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-50 p-4"><div><h2 className="font-semibold text-gray-900">Registration payment</h2><p className="text-sm text-gray-600 mt-1">Select a payment option to view the hospital QR.</p></div><div className="text-right"><p className="text-xs text-gray-500">Registration fee</p><p className="text-2xl font-bold text-blue-800">NPR 5,000</p></div></div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label="Payment method">
      {PAYMENT_METHODS.map((method) => <button type="button" key={method.id} aria-pressed={form.paymentMethod === method.id} onClick={() => { setForm((f) => ({ ...f, paymentMethod: method.id })); setErrors((e) => ({ ...e, paymentMethod: '' })); }} className={`rounded-xl border-2 p-4 text-center transition-colors focus-visible:outline focus-visible:outline-blue-600 ${form.paymentMethod === method.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300 bg-white'}`}>
        <span className="flex h-14 items-center justify-center rounded-md bg-white px-2"><img src={method.logo} alt={method.logoAlt} className="max-h-10 w-full max-w-[160px] object-contain" /></span>
        <span className="block text-sm font-semibold text-gray-900 mt-2">{method.label}</span><span className="block text-xs text-gray-500 mt-1">{method.caption}</span>
      </button>)}
    </div>
    {errors.paymentMethod && <p role="alert" className="form-error">{errors.paymentMethod}</p>}
    {selected && <section className="rounded-xl border border-gray-200 p-4 text-center" aria-label={`${selected.label} payment QR`}>
      <h3 className="font-semibold text-gray-900">Pay with {selected.label}</h3><p className="text-xs text-gray-500 mt-1">{selected.caption} · HAMS Hospital</p>
      <img src={selected.qr} alt={`${selected.caption} payment QR for HAMS Hospital`} className="mx-auto mt-4 max-h-[440px] w-auto max-w-full object-contain" />
      <a href={selected.qr} download className="inline-block text-sm text-blue-700 underline mt-3">Download QR</a>
      <p className="text-sm text-gray-600 mt-3">Pay NPR 5,000 and save a screenshot of the successful transaction.</p>
    </section>}
    <div className="rounded-xl border border-dashed border-gray-300 p-4">
      <FileInput id="payment-screenshot" label="Upload payment screenshot" imagesOnly value={form.paymentScreenshot} error={errors.paymentScreenshot} onBusy={onBusy} onChange={(file) => setForm((f) => ({ ...f, paymentScreenshot: file }))} onError={(error) => setErrors((e) => ({ ...e, paymentScreenshot: error }))} />
      {form.paymentScreenshot && <img src={form.paymentScreenshot.dataUrl} alt="Your selected payment screenshot" className="mt-4 max-h-56 max-w-full rounded border border-gray-100 object-contain" />}
    </div>
    <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Your payment screenshot and company documents will be reviewed by HAMS. Submission does not automatically approve your account. We will email you the decision.</p>
  </div>;
}
