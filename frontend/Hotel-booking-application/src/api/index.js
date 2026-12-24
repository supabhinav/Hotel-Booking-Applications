import { api } from "./client"

const data = (promise) => promise.then((res) => res.data)

/* ---------- Auth ---------- */
export const registerUser = (registration) => data(api.post("/auth/register-user", registration))
export const loginUser = (credentials) => data(api.post("/auth/login", credentials))

/* ---------- Rooms ---------- */
export const getAllRooms = () => data(api.get("/rooms/all-rooms"))
export const getRoomById = (roomId) => data(api.get(`/rooms/room/${roomId}`))
export const getRoomTypes = () => data(api.get("/rooms/room/types"))

export const getAvailableRooms = (checkInDate, checkOutDate, roomType) =>
	data(api.get("/rooms/available-rooms", { params: { checkInDate, checkOutDate, roomType: roomType || undefined } }))

const roomForm = ({ photo, roomType, roomPrice }) => {
	const form = new FormData()
	if (photo instanceof File) form.append("photo", photo)
	if (roomType) form.append("roomType", roomType)
	if (roomPrice !== "" && roomPrice != null) form.append("roomPrice", roomPrice)
	return form
}

export const addRoom = (room) => data(api.post("/rooms/add/new-room", roomForm(room)))
export const updateRoom = (roomId, room) => data(api.put(`/rooms/update/${roomId}`, roomForm(room)))
export const deleteRoom = (roomId) => data(api.delete(`/rooms/delete/room/${roomId}`))

/* ---------- Bookings ---------- */
export const bookRoom = (roomId, booking) => data(api.post(`/bookings/room/${roomId}/booking`, booking))
export const getAllBookings = () => data(api.get("/bookings/all-bookings"))
export const getBookingByConfirmationCode = (code) =>
	data(api.get(`/bookings/confirmation/${encodeURIComponent(code.trim())}`))
export const getBookingsByUser = (email) => data(api.get(`/bookings/user/${encodeURIComponent(email)}/bookings`))
export const cancelBooking = (bookingId) => data(api.delete(`/bookings/booking/${bookingId}/delete`))

/* ---------- Users ---------- */
export const getUser = (email) => data(api.get(`/users/${encodeURIComponent(email)}`))
export const deleteUser = (email) => data(api.delete(`/users/delete/${encodeURIComponent(email)}`))
