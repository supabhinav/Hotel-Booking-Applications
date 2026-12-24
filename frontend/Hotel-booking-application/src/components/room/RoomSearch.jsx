import { useEffect, useState } from "react"
import { Col, Form, Row } from "react-bootstrap"
import { FaSearch } from "react-icons/fa"
import { getRoomTypes } from "../../api"
import { addDaysISO, todayISO } from "../../utils/format"

/** Date + room type search form. Calls onSearch({ checkInDate, checkOutDate, roomType }). */
const RoomSearch = ({ initial = {}, onSearch, compact = false }) => {
	const [query, setQuery] = useState({
		checkInDate: initial.checkInDate || "",
		checkOutDate: initial.checkOutDate || "",
		roomType: initial.roomType || ""
	})
	const [roomTypes, setRoomTypes] = useState([])
	const [error, setError] = useState("")

	useEffect(() => {
		getRoomTypes().then(setRoomTypes).catch(() => setRoomTypes([]))
	}, [])

	const update = (e) => {
		const { name, value } = e.target
		setQuery((q) => {
			const next = { ...q, [name]: value }
			// Keep check-out after check-in when the guest moves check-in later.
			if (name === "checkInDate" && value && (!q.checkOutDate || q.checkOutDate <= value)) {
				next.checkOutDate = addDaysISO(value, 1)
			}
			return next
		})
		setError("")
	}

	const submit = (e) => {
		e.preventDefault()
		if (!query.checkInDate || !query.checkOutDate) return setError("Choose your check-in and check-out dates.")
		if (query.checkOutDate <= query.checkInDate) return setError("Check-out must be after check-in.")
		onSearch(query)
	}

	return (
		<Form onSubmit={submit} className={compact ? "" : "search-card"} noValidate>
			<Row className="g-3 align-items-end">
				<Col md={6} lg={3}>
					<Form.Label htmlFor="checkInDate">Check-in</Form.Label>
					<Form.Control id="checkInDate" type="date" name="checkInDate" min={todayISO()} value={query.checkInDate} onChange={update} />
				</Col>
				<Col md={6} lg={3}>
					<Form.Label htmlFor="checkOutDate">Check-out</Form.Label>
					<Form.Control
						id="checkOutDate"
						type="date"
						name="checkOutDate"
						min={query.checkInDate ? addDaysISO(query.checkInDate, 1) : todayISO()}
						value={query.checkOutDate}
						onChange={update}
					/>
				</Col>
				<Col md={6} lg={3}>
					<Form.Label htmlFor="roomType">Room type</Form.Label>
					<Form.Select id="roomType" name="roomType" value={query.roomType} onChange={update}>
						<option value="">Any room type</option>
						{roomTypes.map((t) => (
							<option key={t} value={t}>{t}</option>
						))}
					</Form.Select>
				</Col>
				<Col md={6} lg={3}>
					<button type="submit" className="btn btn-gold w-100 d-flex align-items-center justify-content-center gap-2" style={{ height: 48 }}>
						<FaSearch /> Check availability
					</button>
				</Col>
			</Row>
			{error && <div className="text-danger small mt-2">{error}</div>}
		</Form>
	)
}

export default RoomSearch
