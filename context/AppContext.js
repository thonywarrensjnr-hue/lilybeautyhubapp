import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
    const [services, setServices] = useState([
        {
            category: '💅 NAILS',
            items: [
                { id: 1, name: 'Gel Extension', price: '15000' },
                { id: 2, name: 'Acrylic Full Set', price: '12000' },
                { id: 3, name: 'Pedicure', price: '8000' },
                { id: 4, name: 'Manicure', price: '6000' },
                { id: 5, name: 'Nail Art (per finger)', price: '1000' },
            ]
        },
        {
            category: '👩🏾 BRAIDS',
            items: [
                { id: 6, name: 'Small Box Braids', price: '35000' },
                { id: 7, name: 'Medium Box Braids', price: '30000' },
                { id: 8, name: 'Cornrows', price: '15000' },
                { id: 9, name: 'Faux Locs', price: '40000' },
                { id: 10, name: 'Butterfly Locs', price: '45000' },
            ]
        },
        {
            category: '👑 WIGS',
            items: [
                { id: 11, name: 'Wig Installation', price: '10000' },
                { id: 12, name: 'Frontal Installation', price: '15000' },
                { id: 13, name: 'Gele Tying', price: '5000' },
            ]
        },
        {
            category: '🛍️ HAIR FOR SALE',
            items: [
                { id: 14, name: 'Brazilian Bundle (3pcs)', price: '65000' },
                { id: 15, name: 'Frontal (13x4)', price: '35000' },
                { id: 16, name: 'Closure (4x4)', price: '15000' },
            ]
        }
    ]);

    const [appointments, setAppointments] = useState([]);

    const [businessHours, setBusinessHours] = useState({
        monday: { open: '9:00 AM', close: '7:00 PM', closed: false },
        tuesday: { open: '9:00 AM', close: '7:00 PM', closed: false },
        wednesday: { open: '9:00 AM', close: '7:00 PM', closed: false },
        thursday: { open: '9:00 AM', close: '7:00 PM', closed: false },
        friday: { open: '9:00 AM', close: '7:00 PM', closed: false },
        saturday: { open: '10:00 AM', close: '6:00 PM', closed: false },
        sunday: { open: 'Closed', close: 'Closed', closed: true },
    });

    const [blockedDates, setBlockedDates] = useState({});

    // ========== SERVICE FUNCTIONS ==========
    const updateServicePrice = (categoryIndex, itemId, newPrice) => {
        setServices(prevServices => {
            const updated = [...prevServices];
            const itemIndex = updated[categoryIndex].items.findIndex(i => i.id === itemId);
            if (itemIndex !== -1) {
                updated[categoryIndex].items[itemIndex].price = newPrice;
            }
            return updated;
        });
    };

    const addService = (categoryIndex, newService) => {
        setServices(prev => {
            const updated = [...prev];
            const newId = Math.max(...prev.flatMap(c => c.items.map(i => i.id)), 0) + 1;
            updated[categoryIndex].items.push({
                id: newId,
                ...newService
            });
            return updated;
        });
    };

    const deleteService = (categoryIndex, itemId) => {
        setServices(prev => {
            const updated = [...prev];
            updated[categoryIndex].items = updated[categoryIndex].items.filter(i => i.id !== itemId);
            return updated;
        });
    };

    // ========== APPOINTMENT FUNCTIONS ==========
    const addAppointment = (appointment) => {
        const newId = appointments.length + 1;
        const newAppointment = { id: newId, ...appointment };
        setAppointments([...appointments, newAppointment]);
        return newAppointment;
    };

    const updateAppointmentStatus = (id, status) => {
        setAppointments(prev =>
            prev.map(apt => apt.id === id ? { ...apt, status } : apt)
        );
    };

    // ========== BUSINESS HOURS FUNCTIONS ==========
    const toggleDayClosed = (day) => {
        setBusinessHours(prev => ({
            ...prev,
            [day]: { ...prev[day], closed: !prev[day].closed }
        }));
    };

    const updateBusinessHours = (day, hours) => {
        setBusinessHours(prev => ({
            ...prev,
            [day]: hours
        }));
    };

    // ========== BLOCKED DATES FUNCTIONS ==========
    const blockDate = (date, reason) => {
        setBlockedDates(prev => ({
            ...prev,
            [date]: { blocked: true, reason }
        }));
    };

    const unblockDate = (date) => {
        setBlockedDates(prev => {
            const updated = { ...prev };
            delete updated[date];
            return updated;
        });
    };

    return (
        <AppContext.Provider value={{
            services,
            updateServicePrice,
            addService,
            deleteService,
            appointments,
            addAppointment,
            updateAppointmentStatus,
            businessHours,
            toggleDayClosed,
            updateBusinessHours,
            blockedDates,
            blockDate,
            unblockDate,
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within AppProvider');
    }
    return context;
};
