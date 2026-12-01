import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total, limit } = pagination;
  const firstPage = pages <= 5 || page <= 3 ? 1 : Math.min(page - 2, pages - 4);
  return (
    <nav className="workspace-pagination" aria-label="Pagination">
      <p>
        Showing{" "}
        <strong>
          {(page - 1) * limit + 1}–{Math.min(page * limit, total)}
        </strong>{" "}
        of {total}
      </p>
      <div>
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeftIcon />
        </button>
        {Array.from(
          { length: Math.min(pages, 5) },
          (_, i) => firstPage + i,
        ).map((p) => (
          <button
            type="button"
            key={p}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
        >
          <ChevronRightIcon />
        </button>
      </div>
    </nav>
  );
}
