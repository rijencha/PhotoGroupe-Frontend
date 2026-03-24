// src/services/auth.jsx

import { sha256 } from '../utils/encryption';

const API_URL = 'http://localhost:4000/users';

const ADMIN_CREDENTIALS = {
    email: 'admin@admin.com',
    password: 'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7',//Admin@123
    role: 'admin',
};

export const doRegister = async (name, email, password) => {
    const response = await fetch(`${API_URL}?email=${email}`);
    const existingUsers = await response.json();

    if (existingUsers.length > 0) {
        throw new Error('An account with this email already exists.');
    }

    const hashedPassword = await sha256(password);
    const newUser = {
        name,
        email,
        password: hashedPassword,
        interests: [],
        createdAt: new Date().toISOString(),
        friends: [], 
        friendRequestsSent: [], 
        friendRequestsReceived: [], 
        notifications: [], 
    };

    const registerResponse = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
    });

    return await registerResponse.json();
};


/**
 * Logs in a user or an admin.
 */
export const doLogin = async (email, password) => {
    const hashedPassword = await sha256(password);

    // 1. Check for Admin Login
    if (email === ADMIN_CREDENTIALS.email && hashedPassword === ADMIN_CREDENTIALS.password) {
        const adminUser = {
            name: 'Admin',
            email: ADMIN_CREDENTIALS.email,
            role: ADMIN_CREDENTIALS.role,
        };

        console.log('Admin user object:', adminUser); 

        
        localStorage.setItem('AUTH_TOKEN', 'dummy_admin_token');
        localStorage.setItem('CURRENT_USER', JSON.stringify(adminUser));
        return adminUser; // Return the admin user object
    }

    // 2. Handle Regular User Login
    const response = await fetch(`${API_URL}?email=${email}&password=${hashedPassword}`);
    const users = await response.json();

    if (users.length > 0) {
        const user = { ...users[0], role: 'user' }; // Ensure role is set
        localStorage.setItem('AUTH_TOKEN', 'dummy_token');
        localStorage.setItem('CURRENT_USER', JSON.stringify(user));
        return user;
    } else {
        throw new Error('Invalid email or password.');
    }
};


export const doLogout = () => {
    localStorage.removeItem('AUTH_TOKEN');
    localStorage.removeItem('CURRENT_USER');
};