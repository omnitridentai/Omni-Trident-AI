import FieldTable from "./FieldTable";
import RecordTabs from "./RecordTabs";
import VendorCompanyDocuments from "./VendorCompanyDocuments";
import VendorPaymentReview from "./VendorPaymentReview";
import { NEPAL_PROVINCES, PRODUCT_CATEGORIES } from "../../utils/helpers";

export const profileForm = (data) =>
  Object.fromEntries(
    [
      "phone",
      "address",
      "city",
      "district",
      "province",
      "website",
      "businessType",
      "description",
      "brandsRepresented",
      "hospitalExperience",
      "otherProducts",
    ]
      .map((key) => [key, data[key] || ""])
      .concat([["productCategories", data.productCategories || []]]),
  );

export default function CompanyRecord({
  vendor,
  activeTab,
  onTabChange,
  admin = false,
  onUpdated,
  editing = false,
  form,
  onChange,
  onCategoriesChange,
  saving = false,
}) {
  const field = (key, label, type = "text") => {
    if (!editing) return vendor[key];
    const props = {
      id: `profile-${key}`,
      name: key,
      value: form[key],
      onChange,
      disabled: saving,
      className: "form-input",
      "aria-label": label,
    };
    if (key === "province")
      return (
        <select {...props}>
          <option value="">Select province</option>
          {NEPAL_PROVINCES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      );
    if (type === "textarea")
      return (
        <textarea
          {...props}
          rows={3}
          maxLength={key === "otherProducts" ? 500 : undefined}
        />
      );
    return <input {...props} type={type} />;
  };
  const categories = editing ? (
    <fieldset disabled={saving} className="category-options">
      <legend className="sr-only">Product categories</legend>
      {PRODUCT_CATEGORIES.map((category) => (
        <label key={category}>
          <input
            type="checkbox"
            checked={form.productCategories.includes(category)}
            onChange={() => onCategoriesChange(category)}
          />
          {category}
        </label>
      ))}
    </fieldset>
  ) : vendor.productCategories?.length ? (
    <div className="record-tags">
      {vendor.productCategories.map((category) => (
        <span key={category}>{category}</span>
      ))}
    </div>
  ) : null;
  const tabs = [
    {
      id: "company",
      label: "Company",
      content: (
        <FieldTable
          title="Company registration"
          description={
            admin
              ? "Legal identity and business registration."
              : "Registration details are managed by HAMS. Contact procurement if a correction is needed."
          }
          rows={[
            ["Company name", vendor.companyName],
            ["Registration number", vendor.registrationNumber],
            ["PAN", vendor.panNumber || vendor.panVatNumber],
            ["VAT number", vendor.vatNumber],
            ["EXIM code", vendor.eximCode],
            ["Business type", field("businessType", "Business type")],
            [
              "Years in business",
              vendor.yearsInBusiness != null
                ? `${vendor.yearsInBusiness} years`
                : null,
            ],
          ]}
        />
      ),
    },
    {
      id: "contact",
      label: "Contact",
      content: (
        <FieldTable
          title="Contact information"
          description="The people and channels for procurement correspondence."
          rows={[
            ["Contact person", vendor.contactPerson],
            ["Email address", vendor.email],
            ["Phone number", field("phone", "Phone number", "tel")],
            ["Alternate mobile", vendor.alternatePhone],
            ["Website", field("website", "Website")],
          ]}
        />
      ),
    },
    {
      id: "address",
      label: "Address",
      content: (
        <FieldTable
          title="Business address"
          description="Registered office and location details."
          rows={[
            ["Street address", field("address", "Street address")],
            ["City", field("city", "City")],
            ["District", field("district", "District")],
            ["Province", field("province", "Province")],
          ]}
        />
      ),
    },
    {
      id: "products",
      label: "Products & experience",
      content: (
        <FieldTable
          title="Products & experience"
          description="Supply categories, represented brands and healthcare experience."
          rows={[
            ["Product categories", categories],
            [
              "Brands represented",
              field("brandsRepresented", "Brands represented"),
            ],
            ...((editing
              ? form.productCategories
              : vendor.productCategories
            )?.includes("Other")
              ? [
                  [
                    "Other products",
                    field("otherProducts", "Other products", "textarea"),
                  ],
                ]
              : []),
            [
              "Company description",
              field("description", "Company description", "textarea"),
            ],
            [
              "Hospital experience",
              field("hospitalExperience", "Hospital experience", "textarea"),
            ],
          ]}
        />
      ),
    },
    {
      id: "documents",
      label: "Documents & turnover",
      content: <VendorCompanyDocuments vendor={vendor} />,
    },
  ];
  if (admin)
    tabs.push({
      id: "payment",
      label: "Payment & decision",
      content: <VendorPaymentReview vendor={vendor} onUpdated={onUpdated} />,
    });
  return (
    <RecordTabs
      tabs={tabs}
      activeTab={activeTab}
      onChange={onTabChange}
      label={admin ? "Vendor information" : "Company profile"}
    />
  );
}
