// books without a cover show their title instead
export default function Cover({ book, size = 'M' }) {
  if (!book.coverId) return <span className="cover cover-text">{book.title}</span>;
  return <img className="cover" src={`https://covers.openlibrary.org/b/id/${book.coverId}-${size}.jpg`} alt={`Cover of ${book.title}`} loading="lazy" />;
}
