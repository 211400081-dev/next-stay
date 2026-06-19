import React, { useState } from 'react';
import { Search, Calendar, Users } from 'lucide-react';
import './SearchWidget.css';

import { useNavigate } from 'react-router-dom';

const SearchWidget = () => {
    const navigate = useNavigate();
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);

    const handleSearch = (e) => {
        e.preventDefault();
        console.log('Searching for:', { checkIn, checkOut, guests });
        navigate('/rooms');
    };

    return (
        <div className="search-widget">
            <form onSubmit={handleSearch} className="search-form">
                <div className="search-group">
                    <label className="search-label">
                        <Calendar size={18} />
                        <span>Check In</span>
                    </label>
                    <input
                        type="date"
                        className="search-input"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        required
                    />
                </div>

                <div className="search-divider"></div>

                <div className="search-group">
                    <label className="search-label">
                        <Calendar size={18} />
                        <span>Check Out</span>
                    </label>
                    <input
                        type="date"
                        className="search-input"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        required
                    />
                </div>

                <div className="search-divider"></div>

                <div className="search-group">
                    <label className="search-label">
                        <Users size={18} />
                        <span>Guests</span>
                    </label>
                    <input
                        type="number"
                        min="1"
                        className="search-input"
                        value={guests}
                        onChange={(e) => setGuests(parseInt(e.target.value))}
                        required
                    />
                </div>

                <button type="submit" className="search-btn">
                    <Search size={20} />
                    <span>Search</span>
                </button>
            </form>
        </div>
    );
};

export default SearchWidget;
