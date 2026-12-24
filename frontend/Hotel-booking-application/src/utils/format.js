import { differenceInCalendarDays, format, isAfter, parseISO, startOfToday } from "date-fns"

const currency = new Intl.NumberFormat(undefined, {
	style: "currency",
	currency: import.meta.env.VITE_CURRENCY || "USD",
	maximumFractionDigits: 0
})

export const formatPrice = (value) => (value == null || value === "" ? "" : currency.format(Number(value)))

const toDate = (value) => (value instanceof Date ? value : parseISO(value))

export const formatDate = (value, pattern = "d MMM yyyy") => (value ? format(toDate(value), pattern) : "")

export const nightsBetween = (checkIn, checkOut) => {
	if (!checkIn || !checkOut) return 0
	return Math.max(0, differenceInCalendarDays(toDate(checkOut), toDate(checkIn)))
}

export const todayISO = () => format(startOfToday(), "yyyy-MM-dd")

export const addDaysISO = (iso, days) => {
	const d = toDate(iso)
	d.setDate(d.getDate() + days)
	return format(d, "yyyy-MM-dd")
}

/** "upcoming" | "in-house" | "completed" for a booking, compared with today. */
export const stayStatus = (booking) => {
	const today = startOfToday()
	if (isAfter(toDate(booking.checkInDate), today)) return "upcoming"
	if (isAfter(toDate(booking.checkOutDate), today)) return "in-house"
	return "completed"
}
