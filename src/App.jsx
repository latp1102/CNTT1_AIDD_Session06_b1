import {useEffect, useState} from 'react';

const initialForm = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-14', startTime: '09:00', endTime: '10:00'};

const displayDate = (date) => {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
};

const parseDisplayDate = (value) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, day, month, year] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  if (parsed.getFullYear() !== Number(year) || parsed.getMonth() !== Number(month) - 1 || parsed.getDate() !== Number(day)) return null;
  return `${year}-${month}-${day}`;
};

export default function App() {
  const [page, setPage] = useState('booking');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [selectedDateText, setSelectedDateText] = useState(displayDate('2026-12-14'));
  const [dateFilterError, setDateFilterError] = useState('');
  const [formDateText, setFormDateText] = useState(displayDate(initialForm.date));

  const loadData = async () => {
    const [roomResponse, bookingResponse] = await Promise.all([fetch('/api/rooms'), fetch('/api/bookings')]);
    if (!roomResponse.ok || !bookingResponse.ok) throw new Error('Không tải được dữ liệu đặt phòng');
    setRooms(await roomResponse.json());
    setBookings(await bookingResponse.json());
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateForm = (event) => setForm({...form, [event.target.name]: event.target.value});

  const openBooking = (roomId) => {
    setForm({...form, roomId: String(roomId), date: selectedDate});
    setFormDateText(displayDate(selectedDate));
    setMessage('');
    setPage('booking');
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    const isoDate = parseDisplayDate(formDateText);
    if (!isoDate) {
      setMessage('Vui lòng nhập ngày theo dạng ngày/tháng/năm');
      return;
    }
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({...form, date: isoDate}),
    });
    const result = await response.json();
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
    if (response.ok) await loadData();
  };

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch "${booking.title}" không?`)) return;
    const response = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'PATCH'});
    const result = await response.json();
    setMessage(response.ok ? 'Đã hủy lịch' : result.error);
    if (response.ok) await loadData();
  };

  const myBookings = bookings.filter((booking) => booking.owner === 'Nam');

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#booking" onClick={() => setPage('booking')}>Đặt phòng họp</a>
        <nav aria-label="Điều hướng chính">
          <button className={page === 'booking' ? 'active' : ''} onClick={() => setPage('booking')}>Đặt phòng</button>
          <button className={page === 'rooms' ? 'active' : ''} onClick={() => setPage('rooms')}>Phòng họp</button>
          <button className={page === 'bookings' ? 'active' : ''} onClick={() => setPage('bookings')}>Lịch của tôi</button>
        </nav>
      </header>

      <main>
        {page === 'booking' && (
          <section className="panel">
            <p className="eyebrow">ĐẶT CHỖ NHANH CHÓNG</p>
            <h1>Đặt phòng họp</h1>
            <form onSubmit={submitBooking}>
              <label>Phòng họp
                <select name="roomId" value={form.roomId} onChange={updateForm}>
                  {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
                </select>
              </label>
              <label>Nội dung cuộc họp
                <input name="title" value={form.title} onChange={updateForm} placeholder="Ví dụ: Họp dự án" required />
              </label>
              <label>Ngày
                <input name="date" type="text" inputMode="numeric" placeholder="dd/mm/yyyy" value={formDateText} onChange={(event) => {
                  setFormDateText(event.target.value);
                  const date = parseDisplayDate(event.target.value);
                  if (date) setForm({...form, date});
                }} required />
              </label>
              <div className="time-row">
                <label>Bắt đầu <input name="startTime" type="time" value={form.startTime} onChange={updateForm} required /></label>
                <label>Kết thúc <input name="endTime" type="time" value={form.endTime} onChange={updateForm} required /></label>
              </div>
              <button className="primary" type="submit">Đặt phòng</button>
              <p className="status-message" role="status">{message}</p>
            </form>
          </section>
        )}

        {page === 'rooms' && (
          <section>
            <p className="eyebrow">KHÔNG GIAN LÀM VIỆC</p>
            <h1>Phòng họp</h1>
            <label className="date-filter">
              <span>Ngày:</span>
              <input
                aria-label="Ngày xem phòng (ngày/tháng/năm)"
                aria-invalid={Boolean(dateFilterError)}
                type="text"
                inputMode="numeric"
                placeholder="dd/mm/yyyy"
                value={selectedDateText}
                onChange={(event) => {
                  setSelectedDateText(event.target.value);
                  const date = parseDisplayDate(event.target.value);
                  if (date) {
                    setSelectedDate(date);
                    setDateFilterError('');
                  } else {
                    setDateFilterError('Vui lòng nhập ngày theo dạng ngày/tháng/năm');
                  }
                }}
              />
            </label>
            {dateFilterError && <p className="error-message" role="alert">{dateFilterError}</p>}
            <div className="room-grid">
              {rooms.map((room) => {
                const booking = bookings.find((item) => item.room_id === room.id && item.date === selectedDate && item.status === 'booked');
                return (
                  <article className="card" key={room.id}>
                    <h2>{room.name}</h2>
                    <p>Sức chứa: {room.capacity} người</p>
                    <p>{booking ? `${booking.start_time}–${booking.end_time} đã đặt` : 'Còn trống cả ngày'}</p>
                    <button className="primary" onClick={() => openBooking(room.id)}>Đặt phòng này</button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {page === 'bookings' && (
          <section>
            <p className="eyebrow">CÁC CUỘC HẸN CỦA BẠN</p>
            <h1>Lịch của tôi</h1>
            <div className="booking-grid">
              {myBookings.map((booking) => (
                <article className="card booking-card" key={booking.id}>
                  <h2>{booking.title}</h2>
                  <p>{booking.room_name}</p>
                  <p>{displayDate(booking.date)} · {booking.start_time}–{booking.end_time}</p>
                  <span className={`badge ${booking.status === 'cancelled' ? 'cancelled' : 'confirmed'}`}>
                    {booking.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                  {booking.status !== 'cancelled' && (
                    <button className="secondary" onClick={() => cancelBooking(booking)}>Hủy lịch</button>
                  )}
                </article>
              ))}
            </div>
            {myBookings.length === 0 && <p>Bạn chưa có lịch đặt phòng nào.</p>}
            <p className="status-message" role="status">{message}</p>
          </section>
        )}
      </main>
    </div>
  );
}
