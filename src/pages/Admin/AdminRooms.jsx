import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, RefreshCw, LayoutGrid, Users } from 'lucide-react';
import RoomModal from '../../components/Admin/RoomModal';
import { roomsAPI, settingsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminRooms = () => {
    const [rooms, setRooms] = useState([]);
    const [settings, setSettings] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [roomsData, settingsData] = await Promise.all([
                roomsAPI.getAllRooms(),
                settingsAPI.getSettings()
            ]);
            setRooms(roomsData || []);
            setSettings(settingsData);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load room inventory. Please retry.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchRooms = fetchData;

    const handleAdd = () => {
        setEditingRoom(null);
        setIsModalOpen(true);
    };

    const handleEdit = (room) => {
        setEditingRoom(room);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this room?')) {
            try {
                await roomsAPI.deleteRoom(id);
                await fetchRooms();
            } catch (err) {
                console.error('Error deleting room:', err);
                alert('Failed to delete room.');
            }
        }
    };

    const handleSave = async (roomData) => {
        try {
            if (editingRoom) {
                await roomsAPI.updateRoom(editingRoom._id, roomData);
            } else {
                await roomsAPI.createRoom(roomData);
            }
            setIsModalOpen(false);
            await fetchRooms();
        } catch (err) {
            console.error('Error saving room:', err);
            alert('Failed to save room details.');
        }
    };

    const filteredRooms = rooms.filter(room =>
        room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const itemVariants = {
        hidden: { y: 10, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="admin-page-container"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div className="dashboard-header" variants={itemVariants}>
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <LayoutGrid size={28} color="#6366f1" />
                        <h1>Room Inventory</h1>
                    </div>
                    <p>Manage categories, pricing, and availability states</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="refresh-btn" onClick={fetchRooms} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        Sync
                    </button>
                    <button className="btn-save" onClick={handleAdd} style={{ padding: '0.625rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={20} /> New Room
                    </button>
                </div>
            </motion.div>

            {error && (
                <motion.div className="error-alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <span>{error}</span>
                    <button onClick={fetchRooms} className="text-btn">Retry</button>
                </motion.div>
            )}

            <motion.div className="table-controls" variants={itemVariants}>
                <div className="search-box" style={{ width: '400px' }}>
                    <Search size={18} color="#64748b" />
                    <input
                        type="text"
                        placeholder="Search by room name or type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </motion.div>

            <motion.div className="modern-table-card" variants={itemVariants} style={{ padding: '0' }}>
                {loading && rooms.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', color: '#64748b' }}>
                        <RefreshCw size={40} className="spin" style={{ color: '#6366f1', marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '500' }}>Loading room data...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Gallery</th>
                                    <th>Room Name</th>
                                    <th>Category</th>
                                    <th>Floor</th>
                                    <th>Capacity</th>
                                    <th>Rate</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <AnimatePresence mode="popLayout">
                                <tbody>
                                    {filteredRooms.map((room, index) => (
                                        <motion.tr
                                            key={room._id}
                                            layout
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ delay: index * 0.03 }}
                                        >
                                            <td>
                                                <img src={room.imageUrl} alt={room.name} className="table-thumb" />
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span className="font-medium">{room.name}</span>
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>ID: {room._id.slice(-6).toUpperCase()}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`type-badge ${room.type.toLowerCase()}`}>{room.type}</span>
                                            </td>
                                            <td style={{ fontWeight: '600', color: '#64748b' }}>L{room.floor || 1}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#475569', fontWeight: '500' }}>
                                                    <Users size={14} /> {room.capacity}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: '700', color: '#1e293b' }}>
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b', marginRight: '2px' }}>{settings?.currency || 'PKR'}</span>
                                                    {room.price.toLocaleString()}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-badge ${room.status.toLowerCase()}`}>
                                                    {room.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                                                    <button className="action-btn edit" title="Edit Room" onClick={() => handleEdit(room)}>
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button className="action-btn delete" title="Delete Room" onClick={() => handleDelete(room._id)}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                    {filteredRooms.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="8" style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                    <Search size={48} opacity={0.2} />
                                                    <p>No rooms matched your search criteria.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </AnimatePresence>
                        </table>
                    </div>
                )}
            </motion.div>

            <RoomModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                initialData={editingRoom}
            />
        </motion.div>
    );
};

export default AdminRooms;
