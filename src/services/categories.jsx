const API_URL = 'http://localhost:4000/categories';

export const getAllCategories = async () => {
    const response = await fetch(`${API_URL}?_sort=title&_order=asc`);
    if (!response.ok) throw new Error('Failed to fetch categories.');
    return await response.json();
};

export const createCategory = async (categoryData) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryData),
    });
    if (!response.ok) throw new Error('Failed to create category.');
    return await response.json();
};

export const deleteCategoryById = async (categoryId) => {
    const response = await fetch(`${API_URL}/${categoryId}`, {
        method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete category.');
};