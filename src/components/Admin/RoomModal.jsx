import React, { useState, useEffect } from 'react';
import { X, Upload, Home, DollarSign, Users, Layers, FileText, CheckCircle2 } from 'lucide-react';
import { settingsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const RoomModal = ({ isOpen, onClose, onSave, initialData }) => {
    const [settings, setSettings] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        type: 'standard',
        capacity: 2,
        floor: 1,
        description: '',
        imageUrl: '',
        status: 'Available',
        amenities: []
    });
    const [uploading, setUploading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                price: initialData.price || '',
                type: initialData.type || 'standard',
                capacity: initialData.capacity || 2,
                floor: initialData.floor || 1,
                description: initialData.description || '',
                imageUrl: initialData.imageUrl || '',
                status: initialData.status || 'Available',
                amenities: initialData.amenities || []
            });
            setImagePreview(initialData.imageUrl || null);
        } else {
            setFormData({
                name: '',
                price: '',
                type: 'standard',
                capacity: 2,
                floor: 1,
                description: '',
                imageUrl: '',
                status: 'Available',
                amenities: []
            });
            setImagePreview(null);
        }
    }, [initialData, isOpen]);

    useEffect(() => {
        if (isOpen) {
            const fetchSettings = async () => {
                try {
                    const data = await settingsAPI.getSettings();
                    setSettings(data);
                } catch (err) {
                    console.error('Error fetching settings:', err);
                }
            };
            fetchSettings();
        }
    }, [isOpen]);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload
        setUploading(true);
        const uploadData = new FormData();
        uploadData.append('image', file);

        try {
            const response = await fetch('http://localhost:5000/api/upload', {
                method: 'POST',
                body: uploadData
            });
            const data = await response.json();
            if (data.imageUrl) {
                setFormData({ ...formData, imageUrl: data.imageUrl });
            }
        } catch (err) {
            console.error('Upload failed:', err);
            alert('Image upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const roomData = {
            ...formData,
            price: Number(formData.price),
            capacity: Number(formData.capacity),
            floor: Number(formData.floor),
            imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=2070'
        };
        onSave(roomData);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="modal-overlay">
                    <motion.div
                        className="modal-content"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    >
                        <div className="modal-header">
                            <div>
                                <h2>{initialData ? 'Update Room Details' : 'Design New Room'}</h2>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                                    Fill in the inventory details for the property
                                </p>
                            </div>
                            <button className="close-btn" onClick={onClose}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="room-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label><Home size={14} style={{ marginRight: '4px' }} /> Room Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g. Deluxe Suite 101"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><Home size={14} style={{ marginRight: '4px' }} /> Room Category *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        required
                                    >
                                        <option value="standard">Standard Class</option>
                                        <option value="deluxe">Deluxe Class</option>
                                        <option value="suite">Executive Suite</option>
                                        <option value="family">Family Wing</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label><DollarSign size={14} style={{ marginRight: '4px' }} /> Price / Night ({settings?.currency || 'PKR'}) *</label>
                                    <input
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                        min="0"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><Users size={14} style={{ marginRight: '4px' }} /> Max Occupancy *</label>
                                    <input
                                        type="number"
                                        value={formData.capacity}
                                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                        required
                                        min="1"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><Layers size={14} style={{ marginRight: '4px' }} /> Floor Level *</label>
                                    <input
                                        type="number"
                                        value={formData.floor}
                                        onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                                        required
                                        min="1"
                                    />
                                </div>

                                <div className="form-group">
                                    <label><CheckCircle2 size={14} style={{ marginRight: '4px' }} /> Initial Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="Available">Available for Booking</option>
                                        <option value="Occupied">Currently Occupied</option>
                                        <option value="Maintenance">Under Maintenance</option>
                                        <option value="Reserved">Pre-Reserved</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label><FileText size={14} style={{ marginRight: '4px' }} /> Room Description</label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Briefly showcase this room's highlights..."
                                ></textarea>
                            </div>

                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Premium Amenities</label>
                                <div className="amenities-grid">
                                    {['wifi', 'ac', 'pool', 'parking', 'breakfast', 'gym'].map(amenity => (
                                        <label key={amenity} className="amenity-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={formData.amenities?.includes(amenity) || false}
                                                onChange={(e) => {
                                                    const currentAmenities = formData.amenities || [];
                                                    if (e.target.checked) {
                                                        setFormData({ ...formData, amenities: [...currentAmenities, amenity] });
                                                    } else {
                                                        setFormData({ ...formData, amenities: currentAmenities.filter(a => a !== amenity) });
                                                    }
                                                }}
                                            />
                                            <span className="capitalize">{amenity}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label><Upload size={14} style={{ marginRight: '4px' }} /> Room Showcase Image</label>
                                <div className={`image-upload-wrapper ${uploading ? 'uploading' : ''}`}>
                                    {imagePreview ? (
                                        <div className="image-preview-container">
                                            <img src={imagePreview} alt="Preview" />
                                            <label htmlFor="imageUpload" className="change-image-overlay">
                                                <Upload size={20} />
                                                <span>Change Image</span>
                                            </label>
                                        </div>
                                    ) : (
                                        <label htmlFor="imageUpload" className="upload-placeholder">
                                            <Upload size={32} />
                                            <span>Upload high-resolution image</span>
                                            <small>JPG, PNG or WebP max 5MB</small>
                                        </label>
                                    )}
                                    <input
                                        id="imageUpload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        style={{ display: 'none' }}
                                    />
                                    {uploading && (
                                        <div className="upload-spinner-container">
                                            <div className="mini-spinner"></div>
                                            <span>Uploading...</span>
                                        </div>
                                    )}
                                </div>
                                <div style={{ marginTop: '1rem' }}>
                                    <label style={{ fontSize: '0.8rem', color: '#64748b' }}>Or provide Image URL</label>
                                    <input
                                        type="url"
                                        value={formData.imageUrl}
                                        onChange={(e) => {
                                            setFormData({ ...formData, imageUrl: e.target.value });
                                            setImagePreview(e.target.value);
                                        }}
                                        placeholder="https://images.unsplash.com/..."
                                        style={{ marginTop: '0.5rem' }}
                                    />
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={onClose}>Discard Change</button>
                                <button type="submit" className="btn-save">
                                    {initialData ? 'Confirm Update' : 'Initialize Room'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default RoomModal;
