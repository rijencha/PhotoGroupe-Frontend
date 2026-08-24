const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

const handleResponse = async (res) => {
    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const errBody = await res.json();
            message = errBody.message || errBody.error || message;
        } catch {}
        throw new Error(message);
    }
    if (res.status === 204) return null;
    return res.json();
};

export const getWorkshops = async (page = 0, size = 12, sort = 'workshopDate') => {
    const params = new URLSearchParams({ page, size, sort });
    const res = await fetch(`${API_BASE}/workshops?${params.toString()}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const getWorkshopById = async (workshopId) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const getRegistrationDefaults = async (workshopId) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}/registration-defaults`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const registerForWorkshop = async (workshopId, registrationData) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}/register`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(registrationData),
    });
    return handleResponse(res);
};

export const getMyWorkshopRegistration = async (workshopId) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}/my-registration`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
}

export const getMyWorkshops = async () => {
    const res = await fetch(`${API_BASE}/workshops/mine`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const createWorkshop = async (workshopData, coverImageFile) => {
    const formData = new FormData();
    formData.append(
        'request',
        new Blob([JSON.stringify(workshopData)], { type: 'application/json' })
    );
    if (coverImageFile) formData.append('coverImage', coverImageFile);

    const res = await fetch(`${API_BASE}/workshops`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}` },
        body: formData,
    });
    return handleResponse(res);
};

export const updateWorkshop = async (workshopId, workshopData, coverImageFile) => {
    const formData = new FormData();
    formData.append(
        'request',
        new Blob([JSON.stringify(workshopData)], { type: 'application/json' })
    );
    if (coverImageFile) formData.append('coverImage', coverImageFile);

    const res = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}` },
        body: formData,
    });
    return handleResponse(res);
};

export const updateWorkshopStatus = async (workshopId, status) => {
    const params = new URLSearchParams({ status });
    const res = await fetch(`${API_BASE}/workshops/${workshopId}/status?${params.toString()}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}` },
    });
    return handleResponse(res);
};

export const deleteWorkshop = async (workshopId) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}` },
    });
    return handleResponse(res);
};

export const getWorkshopParticipants = async (workshopId) => {
    const res = await fetch(`${API_BASE}/workshops/${workshopId}/participants`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};


export const getWorkshopEarnings = async () => {
    const res = await fetch(`${API_BASE}/workshops/earnings`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};