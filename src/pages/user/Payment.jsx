import { useParams } from 'react-router-dom';
import EsewaPayButton from "../../ui/EsewaPayButton";
import EsewaTestButton from '../../ui/EsewaTestButton';

const Payment = () => {
    const { bookingId } = useParams();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-bold text-slate-800">Complete Your Payment</h1>
            <p className="text-slate-500">Pay securely using eSewa.</p>
            <EsewaTestButton bookingId={bookingId} />
        </div>
    );
}
export default Payment;