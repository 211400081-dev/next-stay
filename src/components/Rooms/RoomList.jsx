import React from 'react';
import RoomCard from './RoomCard';
import './RoomList.css';
import { SearchX } from 'lucide-react';

const RoomList = ({ rooms }) => {
    if (rooms.length === 0) {
        return (
            <div className="no-results">
                <SearchX size={48} />
                <h3>No rooms found</h3>
                <p>Try adjusting your search or filters to find what you're looking for.</p>
            </div>
        );
    }

    return (
        <div className="room-list">
            <div className="list-header">
                <h2>Available Rooms</h2>
                <span className="result-count">{rooms.length} results found</span>
            </div>
            <div className="list-grid">
                {rooms.map(room => (
                    <RoomCard key={room._id} room={room} />
                ))}
            </div>
        </div>
    );
};

export default RoomList;
