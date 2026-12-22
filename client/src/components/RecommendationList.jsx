import RecommendationCard from './RecommendationCard';

export default function RecommendationList({ items, setItems, hideBook }) {
  return items.map((item) => (
    <RecommendationCard
      key={item._id}
      item={item}
      hideBook={hideBook}
      onChange={(updated) => setItems((list) => list.map((r) => (r._id === updated._id ? updated : r)))}
      onDelete={(id) => setItems((list) => list.filter((r) => r._id !== id))}
    />
  ));
}
