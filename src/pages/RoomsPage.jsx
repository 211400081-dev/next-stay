import React, { useState, useEffect } from 'react';
import FilterSidebar from '../components/Rooms/FilterSidebar';
import RoomList from '../components/Rooms/RoomList';
import { roomsAPI } from '../services/api';
import './RoomsPage.css';

const RoomsPage = () => {
    // Scroll to top
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [availableTypes, setAvailableTypes] = useState([]);
    const [availableAmenities, setAvailableAmenities] = useState([]);
    const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });
    const [filters, setFilters] = useState({
        maxPrice: 2000,
        types: [],
        amenities: []
    });

    // Fetch rooms from backend
    useEffect(() => {
        const fetchRooms = async () => {
            try {
                setLoading(true);
                const data = await roomsAPI.getAllRooms();
                setRooms(data);

                // Derive dynamic filters
                const types = [...new Set(data.map(room => room.type).filter(Boolean))];
                const amenities = [...new Set(data.flatMap(room => room.amenities || []).filter(Boolean))];
                const maxRoomPrice = Math.max(...data.map(room => room.price || 0), 1000);
                const minRoomPrice = Math.min(...data.map(room => room.price || 0), 0);

                setAvailableTypes(types);
                setAvailableAmenities(amenities);
                setPriceRange({ min: minRoomPrice, max: maxRoomPrice });
                setFilters(prev => ({ ...prev, maxPrice: maxRoomPrice }));

            } catch (err) {
                console.error('Error fetching rooms:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, []);

    // Client-side filtering logic
    const filteredRooms = rooms.filter(room => {
        // Strict exclusion of Maintenance rooms for Guests
        if (room.status === 'Maintenance') return false;

        // Price Filter
        if (room.price > filters.maxPrice) return false;

        // Type Filter (if room has type field)
        if (filters.types.length > 0 && room.type && !filters.types.includes(room.type)) return false;

        // Amenities Filter (if room has amenities field)
        if (filters.amenities.length > 0 && room.amenities) {
            const hasAllAmenities = filters.amenities.every(a => room.amenities.includes(a));
            if (!hasAllAmenities) return false;
        }

        return true;
    });

    return (
        <div className="rooms-page section-padding">
            <div className="container rooms-layout">
                <FilterSidebar
                    filters={filters}
                    setFilters={setFilters}
                    availableTypes={availableTypes}
                    availableAmenities={availableAmenities}
                    priceRange={priceRange}
                />
                <RoomList rooms={filteredRooms} />
            </div>
        </div>
    );
};

export default RoomsPage;
