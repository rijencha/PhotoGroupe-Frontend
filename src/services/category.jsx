const BASE_URL = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});


/**
 * Fetches all categories from the API.
 * @returns {Promise<Array>} Array of category objects with id, title, imageUrl
 */
export const getAllCategories = async (page = 0, pageSize = 20) => {
    const response = await fetch(`${BASE_URL}/categories?page=${page}&size=${pageSize}`, {
        method: "GET",
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.status} ${response.statusText}`);
    }
 
    const data = await response.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.categories)) return data.categories;
    if (Array.isArray(data.content)) return data.content;
 
    console.warn("Unexpected categories response shape:", data);
    return [];
};

export const searchCategories = async (keyword, page = 0, pageSize = 10) => {
    const response = await fetch(
        `${BASE_URL}/categories/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${pageSize}`,
        { method: "GET", headers: getAuthHeaders() }
    );
    if (!response.ok) {
        throw new Error(`Failed to search categories: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.data)) return data.data;
    return [];
};


export const createCategory = async ({ name, description, slug, coverImage }) => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('slug', slug);
    formData.append('coverImage', coverImage); // File object

    const response = await fetch(`${BASE_URL}/categories`, {
        method: 'POST',
        headers: {
      // ✅ NO Content-Type — browser sets multipart/form-data with boundary automatically
      'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
    },
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Failed to create category: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

export const updateCategory = async (id, { name, description, slug, coverImage }) => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('slug', slug);
    if (coverImage instanceof File) {
        formData.append('coverImage', coverImage); // Only append if a new file was chosen
    }

    const response = await fetch(`${BASE_URL}/categories/${id}`, {
        method: 'PUT',
        headers: {
      // ✅ NO Content-Type — browser sets multipart/form-data with boundary automatically
      'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
    },
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Failed to update category: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

/**
 * Deletes a category by ID.
 * @param {number|string} id - Category ID
 * @returns {Promise<void>}
 */
export const deleteCategory = async (id) => {
    const response = await fetch(`${BASE_URL}/categories/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        throw new Error(`Failed to delete category: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
};