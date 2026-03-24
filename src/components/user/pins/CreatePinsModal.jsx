import React, { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import CreatePin from './CreatePin';
import { getAllCategories } from '../../../services/categories';

const CreatePinModal = ({ isOpen, onClose, onPinCreated }) => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        if (isOpen) {
            const fetchCategories = async () => {
                try {
                    const fetchedCategories = await getAllCategories();
                    setCategories(fetchedCategories);
                } catch (err) {
                    console.error("Could not fetch categories for the modal.");
                }
            };
            fetchCategories();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handlePinCreation = (newPin) => {
        onPinCreated(newPin);
        onClose();
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div 
                className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg"
                onClick={e => e.stopPropagation()}
            >
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 p-1 bg-slate-100 rounded-full"
                >
                    <HiX className="h-6 w-6" />
                </button>
                
                <CreatePin onPinCreated={handlePinCreation} categories={categories} />
            </div>
        </div>
    );
};

export default CreatePinModal;