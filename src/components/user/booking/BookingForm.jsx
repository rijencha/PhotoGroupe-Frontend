import React, { useState } from 'react';
import { Calendar, Clock, Camera, User, Mail, Phone, FileText, CheckCircle } from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const EVENT_TYPES = [
  { id: 1, name: 'Wedding', desc: 'Full ceremony & reception' },
  { id: 2, name: 'Birthday Party', desc: 'Milestone celebrations' },
  { id: 3, name: 'Graduation', desc: 'Academic achievements' },
  { id: 4, name: 'Engagement', desc: 'Engagement shoots & proposals' },
  { id: 5, name: 'Corporate', desc: 'Events, headshots & branding' },
  { id: 6, name: 'Baby Shower', desc: 'Maternity & newborn' },
  { id: 7, name: 'Family Reunion', desc: 'Group & family portraits' },
  { id: 8, name: 'Anniversary', desc: 'Couples & vow renewals' },
  { id: 9, name: 'Other', desc: 'Custom / tell us more' },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const UNAVAILABLE = [3, 7, 14, 21, 22];
const CURRENT_YEAR = new Date().getFullYear();

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildCalendar = (year, month) => {
    const today     = new Date();
    const firstDay  = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    const cells     = Array.from({ length: firstDay }, (_, i) => ({ key: `e${i}`, empty: true }));

    for (let d = 1; d <= daysCount; d++) {
        const date    = new Date(year, month, d);
        const isPast  = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        cells.push({ key: `d${d}`, day: d, isPast, isUnavailable: UNAVAILABLE.includes(d), isToday });
    }
    return cells;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-sky-500" />
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
    </div>
);

const EventTypeCard = ({ event, selected, onSelect }) => (
    <button type="button" onClick={() => onSelect(event)}
        className={`w-full text-left rounded-xl border-2 p-3 transition-all ${
            selected ? 'border-sky-500 bg-sky-50' : 'border-slate-100 bg-white hover:border-slate-300'
        }`}>
        <div className="text-2xl mb-1">{event.icon}</div>
        <div className="text-sm font-semibold text-slate-700">{event.name}</div>
        <div className="text-xs text-slate-400 mt-0.5">{event.desc}</div>
    </button>
);

const CalendarPicker = ({ year, month, selectedDate, onSelectDate, onChangeMonth, onChangeYear, onChangeYearSelect, error }) => {
    const cells = buildCalendar(year, month);
    return (
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
            {/* Year selector */}
            <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium text-slate-500">Year:</span>
                <input
                    type="number"
                    min={CURRENT_YEAR}
                    max={CURRENT_YEAR + 10}
                    value={year}
                    onChange={e => {
                    const val = parseInt(e.target.value);
                    if (val >= CURRENT_YEAR && val <= CURRENT_YEAR + 10) onChangeYearSelect(val);
                    }}
                    className="w-24 px-2 py-1 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 text-slate-700"
                />
                </div>

            {/* Month nav */}
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-slate-700">{MONTHS[month]} {year}</span>
                <div className="flex gap-1">
                    <button type="button" onClick={() => onChangeMonth(-1)}
                        className="px-2 py-1 rounded border border-slate-200 text-slate-400 hover:bg-slate-50 text-sm">←</button>
                    <button type="button" onClick={() => onChangeMonth(1)}
                        className="px-2 py-1 rounded border border-slate-200 text-slate-400 hover:bg-slate-50 text-sm">→</button>
                </div>
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 gap-1">
                {DAYS.map(d => (
                    <div key={d} className="text-center text-xs text-slate-400 py-1 font-medium">{d}</div>
                ))}
                {cells.map(cell => {
                    if (cell.empty) return <div key={cell.key} />;
                    const isSelected = selectedDate?.day === cell.day && selectedDate?.month === month && selectedDate?.year === year;
                    const disabled   = cell.isPast || cell.isUnavailable;
                    return (
                        <button key={cell.key} type="button"
                            disabled={disabled}
                            onClick={() => !disabled && onSelectDate({ day: cell.day, month, year })}
                            className={`text-center text-sm py-2 rounded-lg transition-all select-none
                                ${isSelected ? 'bg-sky-500 text-white font-medium' : ''}
                                ${cell.isToday && !isSelected ? 'text-sky-500 font-semibold' : ''}
                                ${disabled ? 'text-slate-200 line-through cursor-not-allowed' : ''}
                                ${!disabled && !isSelected ? 'hover:bg-slate-100 cursor-pointer text-slate-700' : ''}
                            `}>
                            {cell.day}
                        </button>
                    );
                })}
            </div>
            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </div>
    );
};

const TimeSlots = ({ selectedTime, onSelect, error }) => {
   
         const toInputVal = (t) => {
            if (!t) return '';
            const [time, period] = t.split(' ');
            let [h, m] = time.split(':').map(Number);
            if (period === 'PM' && h !== 12) h += 12;
            if (period === 'AM' && h === 12) h = 0;
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        };

        // Convert "HH:MM" → "HH:MM AM/PM"
        const toDisplay = (val) => {
            if (!val) return null;
            let [h, m] = val.split(':').map(Number);
            const period = h >= 12 ? 'PM' : 'AM';
            if (h > 12) h -= 12;
            if (h === 0) h = 12;
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
        };

        return (
            <div>
            <div className="flex items-center gap-3">
                <input
                type="time"
                value={toInputVal(selectedTime)}
                onChange={e => onSelect(toDisplay(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 text-slate-700 bg-white"
                />
                {selectedTime && (
                <span className="text-sm font-medium text-sky-600 bg-sky-50 border border-sky-200 px-3 py-2 rounded-lg">
                    {selectedTime}
                </span>
                )}
            </div>
            <p className="text-xs text-slate-400 mt-2">Pick any start time for your session</p>
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
        );
    };

const InputField = ({ label, icon: Icon, error, ...props }) => (
    <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
        <div className="relative">
            {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />}
            <input {...props}
                className={`w-full ${Icon ? 'pl-9' : 'pl-3'} pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 bg-white ${
                    error ? 'border-red-400' : 'border-slate-200'
                }`}
            />
        </div>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
);

const Summary = ({ eventType, selectedDate, selectedTime }) => {
    const dateStr = selectedDate
        ? `${selectedDate.day} ${MONTHS[selectedDate.month]} ${selectedDate.year}`
        : '—';

    return (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Booking Summary</h4>
            <div className="space-y-2">
                {[
                    { label: 'Event Type', value: eventType ? `${eventType.icon} ${eventType.name}` : '—' },
                    { label: 'Date',       value: dateStr },
                    { label: 'Time',       value: selectedTime || '—' },
                ].map(row => (
                    <div key={row.label} className="flex justify-between text-sm">
                        <span className="text-slate-400">{row.label}</span>
                        <span className="text-slate-700 font-medium">{row.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ─── Success Screen ────────────────────────────────────────────────────────────

const SuccessScreen = ({ eventType, selectedDate, selectedTime, email, onReset }) => (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
        <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-sky-500" />
        </div>
        <div className="text-4xl mb-3">{eventType?.icon}</div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Requested!</h2>
        <p className="text-slate-500 text-sm mb-6 max-w-sm">
            Your <strong>{eventType?.name}</strong> session on{' '}
            <strong>{selectedDate?.day} {MONTHS[selectedDate?.month]} {selectedDate?.year}</strong> at{' '}
            <strong>{selectedTime}</strong> has been sent.
            A confirmation will be sent to <strong>{email}</strong>.
        </p>
        <button onClick={onReset}
            className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-full transition">
            Book another session
        </button>
    </div>
);

// ─── Main BookingForm ─────────────────────────────────────────────────────────

const BookingForm = ({ photographer }) => {
    const today = new Date();

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [currentMonth,  setCurrentMonth]  = useState(today.getMonth());
    const [currentYear,   setCurrentYear]   = useState(today.getFullYear());
    const [selectedDate,  setSelectedDate]  = useState(null);
    const [selectedTime,  setSelectedTime]  = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);

    const handleMonthChange = (dir) => {
        let m = currentMonth + dir;
        let y = currentYear;
        if (m > 11) { m = 0; y++; }
        if (m < 0)  { m = 11; y--; }
        setCurrentMonth(m);
        setCurrentYear(y);
        setSelectedDate(null);
        setSelectedTime(null);
    };

    const handleYearSelect = (y) => {
        setCurrentYear(y);
        setSelectedDate(null);
        setSelectedTime(null);
    };

    const validate = () => {
        const e = {};
        if (!selectedEvent)     e.event = 'Please select an event type';
        if (!form.name.trim())  e.name  = 'Name is required';
        if (!form.email.trim()) e.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
        if (!selectedDate) e.date = 'Please select a date';
        if (!selectedTime) e.time = 'Please select a time';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) setSubmitted(true);
    };

    const handleReset = () => {
        setSubmitted(false);
        setSelectedEvent(null);
        setSelectedDate(null);
        setSelectedTime(null);
        setForm({ name: '', email: '', phone: '', notes: '' });
        setErrors({});
    };

    if (submitted) {
        return (
            <SuccessScreen
                eventType={selectedEvent}
                selectedDate={selectedDate}
                selectedTime={selectedTime}
                email={form.email}
                onReset={handleReset}
            />
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto py-6 px-4">

            {/* Photographer info strip */}
            {photographer && (
                <div className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {photographer.avatar}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-800">{photographer.name}</p>
                        <p className="text-xs text-slate-400">{photographer.specialty} · {photographer.location}</p>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-lg font-bold text-slate-800">{photographer.price}</p>
                        <p className="text-xs text-slate-400">per session</p>
                    </div>
                </div>
            )}

            {/* Step 1 — Event Type */}
            <section>
                <SectionTitle icon={Camera} title="1. Choose event type" />
                <div className="grid grid-cols-3 gap-3">
                    {EVENT_TYPES.map(event => (
                        <EventTypeCard key={event.id} event={event}
                            selected={selectedEvent?.id === event.id}
                            onSelect={setSelectedEvent} />
                    ))}
                </div>
                {errors.event && <p className="text-xs text-red-500 mt-2">{errors.event}</p>}
            </section>

            {/* Step 2 — Date */}
            <section>
                <SectionTitle icon={Calendar} title="2. Pick a date" />
                <CalendarPicker
                    year={currentYear}
                    month={currentMonth}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    onChangeMonth={handleMonthChange}
                    onChangeYearSelect={handleYearSelect}
                    error={errors.date}
                />
            </section>

            {/* Step 3 — Time */}
            <section>
                <SectionTitle icon={Clock} title="3. Pick a time" />
                <TimeSlots selectedTime={selectedTime} onSelect={setSelectedTime} error={errors.time} />
            </section>

            {/* Step 4 — Details */}
            <section>
                <SectionTitle icon={User} title="4. Your details" />
                <div className="grid grid-cols-2 gap-3">
                    <InputField label="Full name *" icon={User} placeholder="Jane Doe"
                        value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                        error={errors.name} />
                    <InputField label="Phone" icon={Phone} placeholder="+1 555 000 0000"
                        value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    <div className="col-span-2">
                        <InputField label="Email *" icon={Mail} type="email" placeholder="you@example.com"
                            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                            error={errors.email} />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Session notes (optional)</label>
                        <div className="relative">
                            <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-300" />
                            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                                placeholder="Tell the photographer your vision, preferred locations, or any special requests..."
                                rows={3}
                                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 resize-none bg-white" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Summary */}
            <Summary eventType={selectedEvent} selectedDate={selectedDate} selectedTime={selectedTime} />

            {/* Submit */}
            <button type="submit"
                className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-full transition text-base">
                Request Booking
            </button>
        </form>
    );
};

export default BookingForm;