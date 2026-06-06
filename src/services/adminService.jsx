const API_BASE = 'http://localhost:8080/api';

// ─── Auth ─────────────────────────────────────────────────────────────────────

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

// ─── Generic request helper ───────────────────────────────────────────────────

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: getAuthHeaders(),
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}
// http://localhost:8080/api/admin/photographers
// ─── Individual endpoints ─────────────────────────────────────────────────────

export async function getAllPhotographers() {
  return request('/admin/photographers');
}

export async function getAllUsers() {
  return request('/admin/all');
}

export async function getAllBookings({ page = 0, size = 20 } = {}) {
  return request(`/users/bookings/admin/all?page=${page}&size=${size}`);
}

// ─── Dashboard aggregator ─────────────────────────────────────────────────────
// Called by Dashboard.jsx as: const data = await adminService()
// Fans out all three API calls in parallel and maps results into the stats shape
// the Dashboard component expects.

const adminService = async () => {
  const [photographers, usersData, bookingsData] = await Promise.all([
    getAllPhotographers(),
    getAllUsers(),
    getAllBookings({ page: 0, size: 100 }),
  ]);

  // Normalise arrays — APIs may return a plain array or a paginated { content: [] }
  const photographerList = Array.isArray(photographers)
    ? photographers
    : photographers?.content ?? [];

  const userList = Array.isArray(usersData)
    ? usersData
    : usersData?.content ?? [];

  const bookingList = Array.isArray(bookingsData)
    ? bookingsData
    : bookingsData?.content ?? [];

  const totalBookings = Array.isArray(bookingsData)
    ? bookingsData.length
    : bookingsData?.totalElements ?? bookingList.length;

  // ── Derived counts ────────────────────────────────────────────────────────
  // Adjust the field names below if your API uses different keys
  // e.g. "verified" vs "isVerified" vs "status === 'VERIFIED'"

  const verifiedPhotographers = photographerList.filter(
    (p) => p.verificationStatus === 'APPROVED'
    ).length;

  const pendingVerification = photographerList.filter(
    (p) => p.verificationStatus === 'PENDING'
    ).length;

  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

  const newUsersToday = userList.filter((u) => {
    const created = u.createdAt || u.joinedAt || u.registeredAt || '';
    return created.startsWith(today);
  }).length;

  const bookingsToday = bookingList.filter((b) => {
    const date = b.bookingDate || b.date || b.scheduledDate || b.createdAt || '';
    return date.startsWith(today);
  }).length;

  // Fields your API may return directly — fall back to 0 if not present
  const activeWorkshops = usersData?.activeWorkshops ?? 0;
  const pendingReports   = usersData?.pendingReports  ?? 0;
  const imagesUploaded   = usersData?.imagesUploaded  ?? 0;

  return {
    totalUsers:            userList.length,
    totalPhotographers:    photographerList.length,
    verifiedPhotographers,
    pendingVerification,
    totalBookings,
    activeWorkshops,
    pendingReports,
    imagesUploaded,
    newUsersToday,
    bookingsToday,
  };
};

export default adminService;
