const API_URL = 'http://localhost:8080/api/users/esewa';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

// ── Ask the backend to build the signed eSewa form payload ──────────────
export const initiateEsewaPayment = async (bookingId) => {
    const res = await fetch(`${API_URL}/initiate/${bookingId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to initiate payment');
    return res.json(); // returns form params (+ optionally a `url`)
};

export const initiateWorkshopPayment = async (workshopId) => {
    const res = await fetch(`${API_URL}/workshop/initiate/${workshopId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to initiate workshop payment');
    return res.json(); // EsewaFormData
};

export const initiateBannerPayment = async (bannerId) => {
    const res = await fetch(`${API_URL}/banner/initiate/${bannerId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to initiate banner payment');
    return res.json(); // EsewaFormData
};

export const initiateBoostPayment = async (boostId) => {
    const res = await fetch(`${API_URL}/boost/initiate/${boostId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to initiate boost payment');
    return res.json(); // EsewaFormData
};

// ── eSewa ePay v2 form-submission endpoints ──────────────────────────────
// Switch ESEWA_GATEWAY_URL to the production URL when you go live.
const ESEWA_GATEWAY_URL_TEST = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const ESEWA_GATEWAY_URL_PROD = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const ESEWA_GATEWAY_URL = ESEWA_GATEWAY_URL_TEST;

export const submitEsewaForm = (formParams) => {
    if (!formParams) throw new Error('Missing eSewa form params');

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = formParams.paymentUrl || ESEWA_GATEWAY_URL;
    const fields = {
        amount:                  formParams.amount,
        tax_amount:              formParams.taxAmount              ?? '0',
        total_amount:            formParams.totalAmount,
        transaction_uuid:        formParams.transactionUuid,
        product_code:            formParams.productCode,
        product_service_charge:  formParams.productServiceCharge  ?? '0',
        product_delivery_charge: formParams.productDeliveryCharge ?? '0',
        success_url:             formParams.successUrl,
        failure_url:             formParams.failureUrl,
        signed_field_names:      formParams.signedFieldNames,
        signature:               formParams.signature,
    };

    Object.entries(fields).forEach(([name, value]) => {
        const input = document.createElement('input');
        input.type  = 'hidden';
        input.name  = name;
        input.value = value ?? '';
        form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
};