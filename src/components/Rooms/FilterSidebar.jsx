import React from 'react';
import './FilterSidebar.css';

const FilterSidebar = ({ filters, setFilters, availableTypes, availableAmenities, priceRange }) => {
    const handleAmenityChange = (amenity) => {
        setFilters(prev => {
            const newAmenities = prev.amenities.includes(amenity)
                ? prev.amenities.filter(a => a !== amenity)
                : [...prev.amenities, amenity];
            return { ...prev, amenities: newAmenities };
        });
    };

    const handleTypeChange = (type) => {
        setFilters(prev => {
            const newTypes = prev.types.includes(type)
                ? prev.types.filter(t => t !== type)
                : [...prev.types, type];
            return { ...prev, types: newTypes };
        });
    };

    const clearFilters = () => {
        setFilters({
            maxPrice: priceRange.max,
            types: [],
            amenities: []
        });
    };

    return (
        <aside className="filter-sidebar">
            <div className="filter-header">
                <h3>Filters</h3>
                <button className="clear-filter-btn" onClick={clearFilters}>Clear All</button>
            </div>

            <div className="filter-divider"></div>

            <div className="filter-group">
                <h3>Price Range</h3>
                <div className="price-slider-container">
                    <div className="price-labels">
                        <span>PKR {priceRange.min}</span>
                        <span>PKR {filters.maxPrice}</span>
                    </div>
                    <input
                        type="range"
                        min={priceRange.min}
                        max={priceRange.max}
                        step="10"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value) })}
                        className="range-slider"
                    />
                </div>
            </div>

            <div className="filter-divider"></div>

            <div className="filter-group">
                <h3>Room Type</h3>
                <div className="checkbox-group">
                    {availableTypes.length > 0 ? (
                        availableTypes.map(type => (
                            <label key={type} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={filters.types.includes(type)}
                                    onChange={() => handleTypeChange(type)}
                                />
                                <span className="capitalize">{type}</span>
                            </label>
                        ))
                    ) : (
                        <p className="no-filters-msg">No types available</p>
                    )}
                </div>
            </div>

            <div className="filter-divider"></div>

            <div className="filter-group">
                <h3>Amenities</h3>
                <div className="checkbox-group">
                    {availableAmenities.length > 0 ? (
                        availableAmenities.map(amenity => (
                            <label key={amenity} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={filters.amenities.includes(amenity)}
                                    onChange={() => handleAmenityChange(amenity)}
                                />
                                <span className="capitalize">{amenity}</span>
                            </label>
                        ))
                    ) : (
                        <p className="no-filters-msg">No amenities available</p>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default FilterSidebar;
