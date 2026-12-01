import FieldTable from "./FieldTable";
import {
  formatDate,
  formatDateTime,
  formatCurrency,
} from "../../utils/helpers";
import {
  ClockIcon,
  TruckIcon,
  CubeIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

export function TenderSummary({ tender }) {
  return (
    <dl className="tender-summary-strip">
      {[
        [TagIcon, "Category", tender.category],
        [
          CubeIcon,
          "Quantity required",
          `${tender.quantity?.toLocaleString() ?? "—"} ${tender.unit || ""}`,
        ],
        [ClockIcon, "Bidding closes", formatDateTime(tender.biddingEndDate)],
        [TruckIcon, "Delivery by", formatDate(tender.deliveryDeadline)],
      ].map(([Icon, label, value]) => (
        <div key={label}>
          <Icon aria-hidden="true" />
          <dt>{label}</dt>
          <dd>{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TenderContent({
  tender,
  view = "details",
  showReferenceRate = false,
}) {
  if (view === "requirements" || view === "terms") {
    const requirements = view === "requirements";
    return (
      <section className="record-section tender-prose">
        <div className="record-section-heading">
          <div>
            <h2>
              {requirements ? "Technical specifications" : "Terms & conditions"}
            </h2>
            <p>
              {requirements
                ? "Product standards and supply requirements for this tender."
                : "Commercial terms to review before submitting a bid."}
            </p>
          </div>
        </div>
        <div className="tender-prose-body">
          <p>
            {(requirements
              ? tender.specifications
              : tender.termsAndConditions) ||
              (requirements
                ? "No additional specifications have been provided."
                : "No additional terms have been provided.")}
          </p>
        </div>
      </section>
    );
  }
  return (
    <div className="tender-main-content">
      <FieldTable
        title="Procurement details"
        description="Product, delivery and pricing requirements."
        rows={[
          ["Product", tender.productName],
          ["Delivery location", tender.deliveryLocation],
          ["Currency", tender.currency],
          ...(showReferenceRate && tender.referenceRate != null
            ? [
                [
                  "Reference rate",
                  formatCurrency(tender.referenceRate, tender.currency),
                ],
              ]
            : []),
          ["Tax included", tender.taxIncluded ? "Yes" : "No"],
          [
            "Delivery charges included",
            tender.deliveryChargesIncluded ? "Yes" : "No",
          ],
        ]}
      />
      <section className="record-section tender-prose">
        <div className="record-section-heading">
          <h2>About this tender</h2>
        </div>
        <div className="tender-prose-body">
          <p>{tender.description || "No description provided."}</p>
        </div>
      </section>
    </div>
  );
}

export function TenderTimeline({ tender }) {
  const milestones = [
    ["Created", tender.createdAt],
    ["Published", tender.publishedAt],
    ["Bidding opens", tender.biddingStartDate],
    ["Bidding closes", tender.biddingEndDate],
    ...(tender.closedAt ? [["Bidding ended", tender.closedAt]] : []),
    ["Delivery deadline", tender.deliveryDeadline],
  ]
    .filter(([, date]) => date)
    .sort((a, b) => new Date(a[1]) - new Date(b[1]));
  return (
    <section className="record-section tender-timeline">
      <div className="record-section-heading">
        <div>
          <h2>Tender timeline</h2>
          <p>Key procurement dates</p>
        </div>
        <ClockIcon />
      </div>
      <ol>
        {milestones.map(([label, date]) => (
          <li
            key={label}
            className={`${new Date(date) <= new Date() ? "milestone-past" : ""} ${label === "Bidding closes" ? "milestone-deadline" : ""}`}
          >
            <span className="milestone-dot" aria-hidden="true" />
            <div>
              <strong>{label}</strong>
              <time dateTime={date}>
                {label === "Delivery deadline"
                  ? formatDate(date)
                  : formatDateTime(date)}
              </time>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
