import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";
import { vendorAPI } from "../../services/api";
import { getErrorMessage } from "../../utils/helpers";
import toast from "react-hot-toast";

export default function DeleteVendorButton({
  vendor,
  onDeleted,
  compact = false,
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  if (vendor.approvalStatus !== "SUSPENDED") return null;
  const remove = async () => {
    setBusy(true);
    try {
      await vendorAPI.deleteVendor(vendor._id, confirmation);
      toast.success("Vendor deleted.");
      setOpen(false);
      if (onDeleted) onDeleted();
      else navigate("/admin/vendors");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="inline-flex" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        className={`btn-danger ${compact ? "text-xs py-1 px-2" : ""}`}
        onClick={() => {
          setConfirmation("");
          setOpen(true);
        }}
      >
        Delete vendor
      </button>
      <Modal
        isOpen={open}
        onClose={() => !busy && setOpen(false)}
        title="Delete suspended vendor"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-700">
            Permanently delete <strong>{vendor.companyName}</strong>, its login
            account, company documents and payment screenshot? This cannot be
            undone. Vendors with bids or awards must remain suspended to
            preserve procurement history.
          </p>
          <div>
            <label
              htmlFor={`delete-vendor-${vendor._id}`}
              className="form-label"
            >
              Type {vendor.companyName} to confirm
            </label>
            <input
              id={`delete-vendor-${vendor._id}`}
              className="form-input"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="btn-secondary"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              disabled={busy || confirmation !== vendor.companyName}
              onClick={remove}
            >
              {busy ? "Deleting…" : "Permanently delete"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
