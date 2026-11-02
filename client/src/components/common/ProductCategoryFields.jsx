import { PRODUCT_CATEGORIES } from '../../utils/helpers';

export default function ProductCategoryFields({ form, setForm, errors = {}, setErrors = () => {} }) {
  const toggle = (category) => {
    setForm((f) => ({ ...f, productCategories: f.productCategories.includes(category) ? f.productCategories.filter((c) => c !== category) : [...f.productCategories, category] }));
    setErrors((e) => ({ ...e, productCategories: '', otherProducts: '' }));
  };
  return <div className="space-y-4">
    <fieldset><legend className="form-label">Product Categories Supplied<span className="text-red-500 ml-0.5">*</span></legend>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">{PRODUCT_CATEGORIES.map((category) => <label key={category} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" className="rounded text-blue-700" checked={form.productCategories.includes(category)} onChange={() => toggle(category)} /><span className="text-sm text-gray-600">{category}</span></label>)}</div>
      {errors.productCategories && <p className="form-error">{errors.productCategories}</p>}
    </fieldset>
    {form.productCategories.includes('Other') && <div><label htmlFor="other-products" className="form-label">Other products — please specify<span className="text-red-500 ml-0.5">*</span></label><input id="other-products" name="otherProducts" className="form-input" maxLength={500} value={form.otherProducts || ''} placeholder="Describe the other products you supply" onChange={(event) => { setForm((f) => ({ ...f, otherProducts: event.target.value })); setErrors((e) => ({ ...e, otherProducts: '' })); }} />{errors.otherProducts && <p className="form-error">{errors.otherProducts}</p>}</div>}
  </div>;
}
