const EsewaTestButton = () => {
    const handlePay = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/users/esewa/initiate', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: 100,
                    productName: "Test Product",
                }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`Backend error ${res.status}: ${errorText}`);
            }

            const params = await res.json();

            // ✅ Recompute signature in browser
            const message = `total_amount=${params.totalAmount},transaction_uuid=${params.transactionUuid},product_code=${params.productCode}`;
            const secret = '8gBm/:&EnhH.1/q';
            const enc = new TextEncoder();
            const key = await crypto.subtle.importKey(
                'raw', enc.encode(secret),
                { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
            );
            const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
            const browserSignature = btoa(String.fromCharCode(...new Uint8Array(sig)));

            const match = params.signature === browserSignature;

            // ✅ Log EVERYTHING before any form creation
            console.log('=== eSewa Debug ===');
            console.table({
                amount:           params.amount,
                total_amount:     params.totalAmount,
                transaction_uuid: params.transactionUuid,
                product_code:     params.productCode,
                payment_url:      params.paymentUrl,
                backend_sig:      params.signature,
                browser_sig:      browserSignature,
                match:            match ? '✅ YES' : '❌ NO',
            });

            // ✅ Stop here — confirm in console before proceeding
            if (!match) {
                alert(`❌ Signature mismatch!\n\nBackend: ${params.signature}\nBrowser: ${browserSignature}\n\nForm NOT submitted.`);
                return; // don't submit if mismatch
            }

            alert(`✅ Signature matches!\nClick OK to proceed to eSewa.`);

            const form = document.createElement('form');
            form.method = 'POST';
            form.action = params.paymentUrl;

            const fields = {
                amount:                  params.amount,
                tax_amount:              params.taxAmount,
                total_amount:            params.totalAmount,
                transaction_uuid:        params.transactionUuid,
                product_code:            params.productCode,
                product_service_charge:  params.productServiceCharge,
                product_delivery_charge: params.productDeliveryCharge,
                success_url:             params.successUrl,
                failure_url:             params.failureUrl,
                signed_field_names:      params.signedFieldNames,
                signature:               params.signature,
            };

            Object.entries(fields).forEach(([name, value]) => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = name;
                input.value = value;
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();

        } catch (err) {
            console.error('=== eSewa Payment Error ===', err);
            alert(`Payment failed: ${err.message}`);
        }
    };

    return (
        <button
            onClick={handlePay}
            className="bg-green-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-600"
        >
            Test eSewa Payment (Rs. 100)
        </button>
    );
};

export default EsewaTestButton;