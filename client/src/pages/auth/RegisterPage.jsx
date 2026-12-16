import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { getErrorMessage, NEPAL_PROVINCES } from '../../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { AuthPage } from '../../components/common/HospitalBrand';
import { CompanyCertificates, TurnoverFields } from '../../components/common/CompanyRegistrationFields';
import { BUSINESS_TYPES, companyErrors } from '../../utils/companyDetails';
import { CheckCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import EmailVerification from '../../components/common/EmailVerification';
import RegistrationPayment from '../../components/common/RegistrationPayment';
import ProductCategoryFields from '../../components/common/ProductCategoryFields';

const STEPS = ['Account', 'Company', 'Products', 'Payment'];

const MobileInput = ({ label, name, countryCodeName, form, errors, onChange, required = true }) => (
  <div>
    <label htmlFor={name} className="form-label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
    <div className="flex gap-2">
      <input aria-label={`${label} country code`} name={countryCodeName} type="tel" readOnly
        className="form-input w-24 shrink-0 bg-gray-100" value="+977" />
      <input id={name} name={name} type="tel" inputMode="numeric" autoComplete={name === 'phone' ? 'tel-national' : 'off'}
        className={`form-input min-w-0 ${errors[name] ? 'border-red-400' : ''}`} value={form[name]} onChange={onChange}
        maxLength={10} pattern="[0-9]{10}" placeholder="98XXXXXXXX" aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined} />
    </div>
    {errors[name] && <p id={`${name}-error`} className="form-error">{errors[name]}</p>}
    {errors[countryCodeName] && <p className="form-error">{errors[countryCodeName]}</p>}
  </div>
);

// Helper components defined outside to prevent re-creation on each render
const FormInput = ({ label, name, type = 'text', placeholder = '', required = true, value, onChange, error, ...rest }) => (
  <div>
    <label htmlFor={name} className="form-label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
    <input
      id={name}
      name={name}
      type={type}
      className={`form-input ${error ? 'border-red-400' : ''}`}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      {...rest}
    />
    {error && <p className="form-error">{error}</p>}
  </div>
);

const FormSelect = ({ label, name, options, required = true, value, onChange, error }) => (
  <div>
    <label htmlFor={name} className="form-label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
    <select
      id={name}
      name={name}
      className={`form-input ${error ? 'border-red-400' : ''}`}
      value={value}
      onChange={onChange}
    >
      <option value="">Select...</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
    {error && <p className="form-error">{error}</p>}
  </div>
);

const RegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [filesReading, setFilesReading] = useState(0);
  const [verification, setVerification] = useState({ token: '', expiresAt: 0 });
  const handleFileBusy = (change) => setFilesReading((count) => count + change);
  const [form, setForm] = useState({
    firstName: '', middleLastName: '', email: '', phone: '', countryCode: '+977',
    alternatePhone: '', alternateCountryCode: '+977', password: '', confirmPassword: '',
    companyName: '', registrationNumber: '', panNumber: '', vatNumber: '', eximCode: '',
    companyRegistration: null, panCertificate: null, vatCertificate: null, eximCertificate: null,
    annualTurnover: Array.from({ length: 3 }, () => ({ year: '', turnover: '', taxAudit: '', auditReport: null })),
    address: '', city: '', district: '', province: '', website: '',
    businessType: '', yearsInBusiness: '',
    productCategories: [], description: '', brandsRepresented: '', hospitalExperience: '',
    otherProducts: '',
    paymentMethod: '', paymentScreenshot: null,
  });
  const [errors, setErrors] = useState({});

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: '' }));
    if (name === 'email') setVerification({ token: '', expiresAt: 0 });
  }, []);

  const validateStep = () => {
    const newErr = {};
    if (step === 0) {
      if (!form.firstName.trim()) newErr.firstName = 'First name is required.';
      if (!form.middleLastName.trim()) newErr.middleLastName = 'Middle & last name is required.';
      if (`${form.firstName.trim()} ${form.middleLastName.trim()}`.length > 100) newErr.middleLastName = 'Full name cannot exceed 100 characters.';
      if (!form.email) newErr.email = 'Email is required.';
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) newErr.email = 'Enter a valid email address.';
      if (!verification.token || verification.expiresAt <= Date.now()) newErr.verification = 'Verify your email before continuing.';
      if (!/^\d{10}$/.test(form.phone)) newErr.phone = 'Enter exactly 10 digits after the country code.';
      if (form.countryCode !== '+977') newErr.countryCode = 'Country code must be +977.';
      if (form.alternatePhone) {
        if (!/^\d{10}$/.test(form.alternatePhone)) newErr.alternatePhone = 'Enter exactly 10 digits after the country code.';
        if (form.alternateCountryCode !== '+977') newErr.alternateCountryCode = 'Country code must be +977.';
      }
      if (!form.password || form.password.length < 8) newErr.password = 'Password must be at least 8 characters.';
      if (form.password !== form.confirmPassword) newErr.confirmPassword = 'Passwords do not match.';
    }
    if (step === 1) {
      if (!form.companyName) newErr.companyName = 'Company name is required.';
      if (!form.registrationNumber) newErr.registrationNumber = 'Registration number is required.';
      Object.assign(newErr, companyErrors(form));
      if (!form.address) newErr.address = 'Address is required.';
      if (!form.city) newErr.city = 'City is required.';
      if (!form.district) newErr.district = 'District is required.';
      if (!form.province) newErr.province = 'Province is required.';
      if (!form.businessType) newErr.businessType = 'Business type is required.';
      if (form.yearsInBusiness === '' || !Number.isInteger(Number(form.yearsInBusiness)) || Number(form.yearsInBusiness) < 0) newErr.yearsInBusiness = 'Enter a non-negative whole number of years.';
    }
    if (step === 2) {
      if (form.productCategories.length === 0) newErr.productCategories = 'Select at least one product category.';
      if (form.productCategories.includes('Other') && !form.otherProducts.trim()) newErr.otherProducts = 'Please specify your other products.';
    }
    if (step === 3) {
      if (!form.paymentMethod) newErr.paymentMethod = 'Select a payment method.';
      if (!form.paymentScreenshot) newErr.paymentScreenshot = 'Upload a screenshot of your successful payment.';
    }
    setErrors(newErr);
    return Object.keys(newErr).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    if (!verification.token || verification.expiresAt <= Date.now()) {
      setVerification({ token: '', expiresAt: 0 }); setStep(0);
      toast.error('Email verification expired. Please verify your email again.'); return;
    }
    setLoading(true);
    try {
      await authAPI.vendorRegister({ ...form, verificationToken: verification.token });
      setSuccess(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
      if (/verification expired|verify your email/i.test(getErrorMessage(err))) { setVerification({ token: '', expiresAt: 0 }); setStep(0); }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthPage><main className="registration-success">
        <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-md w-full text-center">
          <CheckCircleIcon className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Application Submitted</h2>
          <p className="text-gray-500 mb-6">
            Your registration and payment screenshot have been submitted. Please wait while HAMS reviews your payment and company documents. A confirmation email will be sent to <strong>{form.email}</strong>, followed by an approval or decline email. Once approved, log in with the password you created.
          </p>
          <Link to="/login" className="btn-primary inline-block">
            Go to Login
          </Link>
        </div>
      </main></AuthPage>
    );
  }



  return (
    <AuthPage><main className="registration-main hospital-container">
      <div className={`w-full ${step === 1 ? 'max-w-3xl' : 'max-w-2xl'}`}>
        <div className="registration-heading">
          <span className="eyebrow">BECOME A HAMS PARTNER</span>
          <h1>Vendor Registration</h1>
          <p>Create your company profile to participate in HAMS procurement opportunities.</p>
        </div>

        <div className="registration-card">
          {/* Steps */}
          <div className="flex border-b border-gray-200">
            {STEPS.map((s, i) => (
              <div key={s} className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
                i === step ? 'text-blue-700 border-b-2 border-blue-700 bg-blue-50'
                  : i < step ? 'text-emerald-600 bg-emerald-50'
                  : 'text-gray-400'
              }`}>
                <span className="hidden sm:inline">Step {i + 1}: </span>{s}
              </div>
            ))}
          </div>

          <div className="p-6 lg:p-8">
            {/* Step 0: Account */}
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput 
                    label="First Name"
                    name="firstName"
                    autoComplete="given-name"
                    placeholder="Ramesh"
                    value={form.firstName}
                    onChange={handleChange}
                    error={errors.firstName}
                  />
                  <FormInput
                    label="Middle & Last Name"
                    name="middleLastName"
                    placeholder="Prasad Sharma"
                    value={form.middleLastName}
                    onChange={handleChange}
                    error={errors.middleLastName}
                  />
                  <FormInput 
                    label="Email Address" 
                    name="email" 
                    type="email" 
                    placeholder="company@example.com"
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email}
                  />
                </div>
                <EmailVerification key={form.email.trim().toLowerCase()} email={form.email.trim().toLowerCase()} verified={Boolean(verification.token) && verification.expiresAt > Date.now()} onVerified={(token, expiresAt) => { setVerification({ token, expiresAt }); setErrors((e) => ({ ...e, verification: '' })); }} />
                {errors.verification && <p role="alert" className="form-error">{errors.verification}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MobileInput label="Mobile Number" name="phone" countryCodeName="countryCode" form={form} errors={errors} onChange={handleChange} />
                  <MobileInput label="Alternate Mobile Number" name="alternatePhone" countryCodeName="alternateCountryCode" form={form} errors={errors} onChange={handleChange} required={false} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Password<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        name="password"
                        className={`form-input pr-10 ${errors.password ? 'border-red-400' : ''}`}
                        placeholder="Min. 8 characters"
                        value={form.password}
                        onChange={handleChange}
                      />
                      <button type="button" aria-label={showPass ? 'Hide password' : 'Show password'} onClick={() => setShowPass((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPass ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="form-error">{errors.password}</p>}
                  </div>
                  <div>
                    <label className="form-label">Confirm Password<span className="text-red-500 ml-0.5">*</span></label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className={`form-input ${errors.confirmPassword ? 'border-red-400' : ''}`}
                      placeholder="Repeat password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                    />
                    {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Company */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <FormInput 
                      label="Company Name" 
                      name="companyName" 
                      placeholder="ABC Medical Suppliers Pvt. Ltd."
                      value={form.companyName}
                      onChange={handleChange}
                      error={errors.companyName}
                    />
                  </div>
                  <FormInput 
                    label="Company Registration Number" 
                    name="registrationNumber" 
                    placeholder="REG-XXXX-XXX"
                    value={form.registrationNumber}
                    onChange={handleChange}
                    error={errors.registrationNumber}
                  />
                  <CompanyCertificates form={form} errors={errors} setForm={setForm} setErrors={setErrors} onBusy={handleFileBusy} />
                  <div className="sm:col-span-2">
                    <FormInput 
                      label="Registered Address" 
                      name="address" 
                      placeholder="Street / Area"
                      value={form.address}
                      onChange={handleChange}
                      error={errors.address}
                    />
                  </div>
                  <FormInput 
                    label="City" 
                    name="city" 
                    placeholder="Kathmandu"
                    value={form.city}
                    onChange={handleChange}
                    error={errors.city}
                  />
                  <FormInput 
                    label="District" 
                    name="district" 
                    placeholder="Kathmandu"
                    value={form.district}
                    onChange={handleChange}
                    error={errors.district}
                  />
                  <FormSelect 
                    label="Province" 
                    name="province" 
                    options={NEPAL_PROVINCES}
                    value={form.province}
                    onChange={handleChange}
                    error={errors.province}
                  />
                  <FormSelect
                    label="Business Type"
                    name="businessType"
                    options={BUSINESS_TYPES}
                    value={form.businessType}
                    onChange={handleChange}
                    error={errors.businessType}
                  />
                  <FormInput 
                    label="Years in Business" 
                    name="yearsInBusiness" 
                    type="number" 
                    placeholder="5"
                    value={form.yearsInBusiness}
                    onChange={handleChange}
                    error={errors.yearsInBusiness}
                  />
                  <TurnoverFields form={form} errors={errors} setForm={setForm} setErrors={setErrors} onBusy={handleFileBusy} />
                  <FormInput 
                    label="Website (Optional)" 
                    name="website" 
                    required={false} 
                    placeholder="https://example.com"
                    value={form.website}
                    onChange={handleChange}
                    error={errors.website}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Products */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Products Supplied</h2>
                <ProductCategoryFields form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
              </div>
            )}

            {step === 3 && <RegistrationPayment form={form} setForm={setForm} errors={errors} setErrors={setErrors} onBusy={handleFileBusy} />}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-4 border-t border-gray-100">
              {step > 0 ? (
                <button className="btn-secondary" disabled={loading || filesReading > 0} onClick={() => setStep((s) => s - 1)}>
                  ← Back
                </button>
              ) : (
                <Link to="/login" className="btn-secondary">
                  ← Back to Login
                </Link>
              )}
              {step < STEPS.length - 1 ? (
                <button className="btn-primary" onClick={handleNext} disabled={filesReading > 0}>
                  Next →
                </button>
              ) : (
                <button className="btn-primary" onClick={handleSubmit} disabled={loading || filesReading > 0 || !form.paymentMethod || !form.paymentScreenshot}>
                  {loading ? <LoadingSpinner size="sm" /> : 'Submit Registration'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main></AuthPage>
  );
};

export default RegisterPage;
