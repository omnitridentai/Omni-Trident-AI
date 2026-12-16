import { useEffect, useState } from "react";
import { vendorAPI } from "../../services/api";
import toast from "react-hot-toast";
import DocumentPreview from "./DocumentPreview";
import FieldTable from "./FieldTable";

const StoredDocument = ({ vendorId, documentKey, file }) => {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(Boolean(file?.size));
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    let previewUrl = "";
    setUrl("");
    setFailed(false);
    setBusy(Boolean(file?.size));
    if (file?.size) {
      const loadPreview = async () => {
        try {
          const res = await vendorAPI.getDocument(vendorId, documentKey);
          if (!active) return;
          previewUrl = URL.createObjectURL(res.data);
          setUrl(previewUrl);
        } catch {
          if (active) setFailed(true);
        } finally {
          if (active) setBusy(false);
        }
      };
      loadPreview();
    }
    return () => {
      active = false;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [vendorId, documentKey, file?.size, retry]);
  return (
    <div>
      <Download vendorId={vendorId} documentKey={documentKey} file={file} />
      {busy && <p role="status" className="mt-2 text-sm text-gray-500">Loading preview…</p>}
      {failed && (
        <p className="mt-2 text-sm text-gray-500">
          Could not load document preview.{" "}
          <button type="button" className="text-blue-700 underline" onClick={() => setRetry((value) => value + 1)}>
            Retry preview
          </button>
        </p>
      )}
      {url && (
        <DocumentPreview
          url={url}
          name={file.name}
          contentType={file.contentType}
          inline
        />
      )}
    </div>
  );
};

export const Download = ({ vendorId, documentKey, file }) => {
  const [busy, setBusy] = useState(false);
  if (!file?.size) return <span className="text-gray-400">—</span>;
  const download = async () => {
    setBusy(true);
    try {
      const response = await vendorAPI.getDocument(vendorId, documentKey);
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.name;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("Could not download document. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      disabled={busy}
      onClick={download}
      className="text-blue-700 underline text-sm break-all text-left"
    >
      {busy ? "Downloading…" : file.name}
    </button>
  );
};

const VendorCompanyDocuments = ({ vendor }) => {
  const rows = vendor.annualTurnover || [];
  return (
    <section className="card mt-6">
      <h2 className="text-base font-semibold text-gray-900 mb-3">
        Company Certificates &amp; Turnover
      </h2>
      {vendor.uploadsDeletedAt && (
        <p className="text-sm text-gray-500 mb-4">
          Uploaded certificates and audit reports were deleted when this vendor
          was rejected.
        </p>
      )}
      <FieldTable
        title="Company certificates"
        description="View or download the documents submitted at registration."
        rows={[
          ["companyRegistration", "Company registration certificate"],
          ["panCertificate", "PAN certificate"],
          ["vatCertificate", "VAT certificate"],
          ["eximCertificate", "EXIM certificate"],
        ].map(([key, label]) => [
          label,
          <StoredDocument
            key={`${key}-${vendor.documents?.[key]?.size || 0}`}
            vendorId={vendor._id}
            documentKey={key}
            file={vendor.documents?.[key]}
          />,
        ])}
      />
      {rows.length > 0 && (
        <>
          <h3 className="font-semibold text-sm mb-3">
            Turnover in last 3 years
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="bg-blue-50 text-left">
                  {[
                    "Year (Samvat)",
                    "Turnover (NPR in Cr.)",
                    "Tax Audit",
                    "Audit report",
                  ].map((title) => (
                    <th scope="col" key={title} className="p-2 font-medium">
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row._id || index}
                    className="border-b border-gray-100"
                  >
                    <td className="p-2">{row.year}</td>
                    <td className="p-2">{row.turnover}</td>
                    <td className="p-2">{row.taxAudit}</td>
                    <td className="p-2">
                      <StoredDocument
                        vendorId={vendor._id}
                        documentKey={`audit-${index}`}
                        file={row.auditReport}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

export default VendorCompanyDocuments;
