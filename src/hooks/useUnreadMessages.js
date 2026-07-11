import { useState, useEffect, useCallback, useRef } from 'react';
import { getUnreadCount } from '../services/chats';
import { useAuth } from '../context/AuthContext';


const POLL_INTERVAL = 20000; // 20s, tune as needed

export const useUnreadMessages = () => {
    const { currentUser } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);
    const intervalRef = useRef(null);

    const refreshUnreadCount = useCallback(async () => {
        if (!currentUser) return;
        try {
            const data = await getUnreadCount();
            setUnreadCount(data.unread ?? 0);
        } catch (err) {
            console.error('Failed to refresh unread count', err);
        }
    }, [currentUser]);

    useEffect(() => {
        if (!currentUser) {
            setUnreadCount(0);
            return;
        }

        refreshUnreadCount(); // initial fetch

        intervalRef.current = setInterval(refreshUnreadCount, POLL_INTERVAL);
        const handleFocus = () => refreshUnreadCount();
        window.addEventListener('focus', handleFocus);

        return () => {
            clearInterval(intervalRef.current);
            window.removeEventListener('focus', handleFocus);
        };
    }, [currentUser, refreshUnreadCount]);

    return { unreadCount, refreshUnreadCount };
};