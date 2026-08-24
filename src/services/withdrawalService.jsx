// services/withdrawalService.js

const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

async function handleResponse(res) {
    if (res.status === 204) return null; // no content (e.g. delete)
    const isJson = res.headers.get('content-type')?.includes('application/json');
    const body = isJson ? await res.json() : await res.text();

    if (!res.ok) {
        const message = isJson ? (body.message || JSON.stringify(body)) : body;
        throw new Error(message || `Request failed with status ${res.status}`);
    }
    return body;
}

function buildQuery(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.append(key, value);
        }
    });
    const qs = query.toString();
    return qs ? `?${qs}` : '';
}

// ── Balance ──────────────────────────────────────────────────────────────

export async function getBalance() {
    const res = await fetch(`${API_BASE}/payouts/balance`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

// ── Payout accounts ──────────────────────────────────────────────────────

export async function getPayoutAccounts() {
    const res = await fetch(`${API_BASE}/payouts/accounts`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function addPayoutAccount(payload) {
    // payload: { type: 'BANK' | 'ESEWA', holderName, bankName?, accountNumber?, esewaId? }
    const res = await fetch(`${API_BASE}/payouts/accounts`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    return handleResponse(res);
}

export async function deletePayoutAccount(accountId) {
    const res = await fetch(`${API_BASE}/payouts/accounts/${accountId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

// ── Withdrawals (photographer) ────────────────────────────────────────────

export async function requestWithdrawal({ amount, payoutAccountId }) {
    const res = await fetch(`${API_BASE}/payouts`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ amount, payoutAccountId }),
    });
    return handleResponse(res);
}

export async function getMyWithdrawals({ page = 0, size = 10, sort } = {}) {
    const qs = buildQuery({ page, size, sort });
    const res = await fetch(`${API_BASE}/payouts${qs}`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

// ── Admin ──────────────────────────────────────────────────────────────

export async function getAllWithdrawalsAdmin({ status, page = 0, size = 10, sort } = {}) {
    const qs = buildQuery({ status, page, size, sort });
    const res = await fetch(`${API_BASE}/payouts/admin${qs}`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function getPendingWithdrawalsAdmin({ page = 0, size = 10 } = {}) {
    const qs = buildQuery({ page, size });
    const res = await fetch(`${API_BASE}/payouts/admin/pending${qs}`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function markWithdrawalProcessing(withdrawalId) {
    const res = await fetch(`${API_BASE}/payouts/admin/${withdrawalId}/processing`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function markWithdrawalCompleted(withdrawalId, reference) {
    const qs = buildQuery({ reference });
    const res = await fetch(`${API_BASE}/payouts/admin/${withdrawalId}/complete${qs}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function markWithdrawalFailed(withdrawalId, reason) {
    const qs = buildQuery({ reason });
    const res = await fetch(`${API_BASE}/payouts/admin/${withdrawalId}/fail${qs}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

// ── Withdrawal Receipt ────────────────────────────────────────────────────

export async function getWithdrawalReceipt(withdrawalId) {
    const res = await fetch(`${API_BASE}/payouts/${withdrawalId}/receipt`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export async function downloadWithdrawalReceipt(withdrawalId) {
    const res = await fetch(`${API_BASE}/payouts/${withdrawalId}/receipt/download`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
            // no Content-Type here — we're not sending JSON, and it's a GET
        },
    });

    if (!res.ok) {
        // try to read an error message if the server responded with JSON instead of a PDF
        const isJson = res.headers.get('content-type')?.includes('application/json');
        const body = isJson ? await res.json() : await res.text();
        throw new Error(isJson ? (body.message || JSON.stringify(body)) : body || `Request failed with status ${res.status}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `withdrawal-receipt-${withdrawalId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
}

// ── Revenue ────────────────────────────────────────────────────────────

export async function getRevenue() {
    const res = await fetch(`${API_BASE}/payouts/revenue`, {
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}