import React, { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import CreatePin from './CreatePin';
import { getAllCategories } from '../../../services/category';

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
                className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* <button 
                    onClick={onClose}
                    className="absolute top-2 right-2 z-50 text-slate-800 hover:text-slate-800 p-1.5 "
                >
                    <HiX className="h-5 w-5" />
                </button> */}
                
                <CreatePin onPinCreated={handlePinCreation}
                 categories={categories} onClose={onClose} />
            </div>
        </div>
    );
};

export default CreatePinModal;