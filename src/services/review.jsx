const API_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});


// POST /api/users/{photographerId}/reviews
export const addReview = async (photographerId, { rating, comment }) => {
  const res = await fetch(`${API_URL}/${photographerId}/reviews`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ rating, comment }),
  });
  if (!res.ok) throw new Error('Failed to add review');
  return res.json();
};

// PUT /api/users/reviews/{reviewId}
export const updateReview = async (reviewId, { rating, comment }) => {
  const res = await fetch(`${API_URL}/reviews/${reviewId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ rating, comment }),
  });
  if (!res.ok) throw new Error('Failed to update review');
  return res.json();
};

// DELETE /api/users/reviews/{reviewId}
export const deleteReview = async (reviewId) => {
  const res = await fetch(`${API_URL}/reviews/${reviewId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete review');
  if (res.status === 204) return true;
  try { return await res.json(); } catch { return true; }
};

// GET /api/users/{photographerId}/reviews?page=0&size=10
// GET /api/users/{photographerId}/reviews?page=0&size=20
// Fetches every page and returns the full flat list, so callers
// (Profile.jsx, Portfolio.jsx) don't need to worry about pagination.
export const getReviews = async (photographerId, size = 20) => {
  let page = 0;
  let allReviews = [];
  let isLastPage = false;

  while (!isLastPage) {
    const res = await fetch(
      `${API_URL}/${photographerId}/reviews?page=${page}&size=${size}`,
      { method: 'GET', headers: getAuthHeaders() }
    );
    if (!res.ok) throw new Error('Failed to fetch reviews');
    const data = await res.json();

    if (Array.isArray(data)) {
      // Backend returned a plain array (not paginated) — nothing more to fetch.
      allReviews = data;
      break;
    }

    allReviews = allReviews.concat(data.content ?? []);
    isLastPage = data.last ?? true;
    page += 1;
  }

  return allReviews;
};

// GET /api/users/{photographerId}/rating  ← rating summary
export const getRatingSummary = async (photographerId, page = 0, size = 10) => {
  const res = await fetch(
    `${API_URL}/${photographerId}/rating?page=${page}&size=${size}`,
    { method: 'GET', headers: getAuthHeaders() }
  );
  if (!res.ok) throw new Error('Failed to fetch rating summary');
  return res.json(); // { photographerId, averageRating, totalReviews }
};