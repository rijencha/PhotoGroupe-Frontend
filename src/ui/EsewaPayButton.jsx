import React, { useRef } from 'react';
import { initiateEsewaPayment } from '../services/esewaService';


const EsewaPayButton = ({ bookingId }) => {
    const formRef = useRef(null);

    const handlePay = async () => {
        if (!bookingId) {
        console.error('bookingId is missing');
        return;
    }
        try {
            const params = await initiateEsewaPayment(bookingId);

            // Build and auto-submit a hidden form to eSewa
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = params.payment_url;

            const fields = [
                'amount', 'tax_amount', 'total_amount', 'transaction_uuid',
                'product_code', 'product_service_charge', 'product_delivery_charge',
                'success_url', 'failure_url', 'signed_field_names', 'signature'
            ];

            fields.forEach(key => {
                const input = document.createElement('input');
                input.type  = 'hidden';
                input.name  = key;
                input.value = params[key];
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();
        } catch (err) {
            console.error('eSewa payment error:', err);
        }
    };

    return (
        <button
            onClick={handlePay}
            className="bg-green-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-600"
        >
            Pay with eSewa
        </button>
    );
};

export default EsewaPayButton;