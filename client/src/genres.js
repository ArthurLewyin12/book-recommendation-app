export const GENRES = [
  'Fiction', 'Fantasy', 'Science fiction', 'Mystery', 'Romance', 'History',
  'Biography', 'Science', 'Business', 'Self-help', 'Poetry', 'Children',
];

export const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
