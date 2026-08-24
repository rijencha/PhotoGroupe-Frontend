import { useState, useEffect, useCallback } from 'react';
import { getMyWorkshops } from '../services/workshopService';


export const useWorkshopBadge = (isPhotographer) => {
    const [workshopBadge, setWorkshopBadge] = useState(0);

    const refreshWorkshopBadge = useCallback(async () => {
        if (!isPhotographer) { setWorkshopBadge(0); return; }
        try {
            const workshops = await getMyWorkshops();
            const list = Array.isArray(workshops) ? workshops : (workshops?.content ?? []);
            // Swap this filter for whatever "needs attention" means for you
            // e.g. workshops with pending participant approvals, or open seats closing soon
            setWorkshopBadge(list.filter(w => w.status === 'ACTIVE' && w.availableSeats > 0).length);
        } catch {
            setWorkshopBadge(0);
        }
    }, [isPhotographer]);

    useEffect(() => {
        refreshWorkshopBadge();
        const interval = setInterval(refreshWorkshopBadge, 60000);
        return () => clearInterval(interval);
    }, [refreshWorkshopBadge]);

    return { workshopBadge, refreshWorkshopBadge };
};