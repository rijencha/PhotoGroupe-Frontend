import { useState, useEffect, useCallback } from 'react';
import { getMyBookings, getPhotographerBookings } from '../services/booking';

export const useBookingBadge = (currentUser, isPhotographer) => {
    const [bookingBadge, setBookingBadge] = useState(0);

    const refreshBookingBadge = useCallback(async () => {
        if (!currentUser) { setBookingBadge(0); return; }
        try {
            if (isPhotographer) {
                // Photographer dashboard: count requests awaiting response
                const data = await getPhotographerBookings(0, 50);
                const list = data?.content ?? [];
                setBookingBadge(list.filter(b => b.status === 'PENDING').length);
            } else {
                // Regular user "My Bookings": count recently accepted (last 48h), unpaid bookings
                const bookings = await getMyBookings();
                const list = Array.isArray(bookings) ? bookings : (bookings?.content ?? []);
                const recentlyAccepted = list.filter(b => {
                    if (b.status !== 'CONFIRMED' || b.paymentStatus !== 'PAID') return false;
                    if (!b.updatedAt) return true; // no timestamp available, fall back to showing it
                    const hoursSince = (Date.now() - new Date(b.updatedAt).getTime()) / 36e5;
                    return hoursSince <= 48;
                });
                setBookingBadge(recentlyAccepted.length);
            }
        } catch {
            setBookingBadge(0);
        }
    }, [currentUser, isPhotographer]);

    useEffect(() => {
        refreshBookingBadge();
        const interval = setInterval(refreshBookingBadge, 60000); // poll every 60s
        return () => clearInterval(interval);
    }, [refreshBookingBadge]);

    return { bookingBadge, refreshBookingBadge };
};