// src/utils/permissions.js
export const canAccessPhotographerFeatures = (user) => {
    return user?.role === 'PHOTOGRAPHER' && user?.verified === true;
};

export const isPhotographer = (user) => {
    return user?.role === 'PHOTOGRAPHER';
};