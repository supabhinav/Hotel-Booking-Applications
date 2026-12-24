import { useEffect, useMemo, useState } from "react"
import { Col, Container, Form, Pagination, Row } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"
import { FaCalendarTimes } from "react-icons/fa"
import { getAllRooms, getAvailableRooms } from "../api"
import RoomSearch from "../components/room/RoomSearch"
import RoomCard from "../components/room/RoomCard"
import { EmptyState, ErrorMessage, PageHero, RoomCardSkeleton } from "../components/ui"
import { formatDate, nightsBetween } from "../utils/format"

const PER_PAGE = 9

const Rooms = () => {
	const [params, setParams] = useSearchParams()
	const checkInDate = params.get("checkInDate") || ""
	const checkOutDate = params.get("checkOutDate") || ""
	const roomType = params.get("roomType") || ""
	const searching = Boolean(checkInDate && checkOutDate)

	const [rooms, setRooms] = useState(null)
	const [error, setError] = useState("")
	const [sort, setSort] = useState("price-asc")
	const [typeFilter, setTypeFilter] = useState("")
	const [page, setPage] = useState(1)

	const load = () => {
		setRooms(null)
		setError("")
		const request = searching ? getAvailableRooms(checkInDate, checkOutDate, roomType) : getAllRooms()
		request
			.then((data) => setRooms(data || []))
			.catch((e) => {
				setError(e.message)
				setRooms([])
			})
	}
	useEffect(load, [checkInDate, checkOutDate, roomType]) // eslint-disable-line react-hooks/exhaustive-deps
	useEffect(() => {
		setPage(1)
	}, [checkInDate, checkOutDate, roomType, typeFilter, sort])

	const types = useMemo(() => [...new Set((rooms || []).map((r) => r.roomType))].sort(), [rooms])

	const visible = useMemo(() => {
		if (!rooms) return null
		const list = typeFilter ? rooms.filter((r) => r.roomType === typeFilter) : [...rooms]
		list.sort((a, b) => (sort === "price-asc" ? a.roomPrice - b.roomPrice : b.roomPrice - a.roomPrice))
		return list
	}, [rooms, typeFilter, sort])

	const pages = visible ? Math.max(1, Math.ceil(visible.length / PER_PAGE)) : 1
	const pageItems = visible?.slice((page - 1) * PER_PAGE, page * PER_PAGE)
	const searchSuffix = searching ? `?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}` : ""

	return (
		<>
			<PageHero eyebrow="Rooms & suites" title="Find your room" subtitle="Choose your dates to see what's available." />
			<Container className="section-tight">
				<div className="lh-card lh-card-body mb-4" style={{ marginTop: "-5rem", position: "relative", zIndex: 2 }}>
					<RoomSearch
						compact
						key={`${checkInDate}-${checkOutDate}-${roomType}`}
						initial={{ checkInDate, checkOutDate, roomType }}
						onSearch={(q) => setParams(Object.fromEntries(Object.entries(q).filter(([, v]) => v)))}
					/>
				</div>

				<div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
					<div>
						{searching ? (
							<>
								<h5 className="mb-0">
									{visible ? `${visible.length} room${visible.length === 1 ? "" : "s"} available` : "Searching..."}
								</h5>
								<div className="text-muted-lh small">
									{formatDate(checkInDate)} to {formatDate(checkOutDate)} · {nightsBetween(checkInDate, checkOutDate)} night{nightsBetween(checkInDate, checkOutDate) === 1 ? "" : "s"}
									<button className="btn btn-link btn-sm p-0 ms-2 align-baseline" onClick={() => setParams({})}>
										Clear dates
									</button>
								</div>
							</>
						) : (
							<h5 className="mb-0">All rooms</h5>
						)}
					</div>
					<div className="d-flex gap-2">
						<Form.Select size="sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter by room type" style={{ minWidth: 170 }}>
							<option value="">All types</option>
							{types.map((t) => <option key={t} value={t}>{t}</option>)}
						</Form.Select>
						<Form.Select size="sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort rooms" style={{ minWidth: 170 }}>
							<option value="price-asc">Price: low to high</option>
							<option value="price-desc">Price: high to low</option>
						</Form.Select>
					</div>
				</div>

				<ErrorMessage onRetry={load}>{error}</ErrorMessage>

				<Row className="g-4">
					{pageItems === undefined || visible === null
						? Array.from({ length: 6 }).map((_, i) => <Col md={6} lg={4} key={i}><RoomCardSkeleton /></Col>)
						: pageItems.map((room) => (
								<Col md={6} lg={4} key={room.id}><RoomCard room={room} search={searchSuffix} /></Col>
						))}
				</Row>

				{visible?.length === 0 && !error && (
					<EmptyState
						icon={<FaCalendarTimes />}
						title={searching ? "No rooms available for these dates" : "No rooms to show"}
						action={searching && <button className="btn btn-ghost" onClick={() => setParams({})}>See all rooms</button>}>
						{searching ? "Try different dates or another room type." : "Check back soon."}
					</EmptyState>
				)}

				{pages > 1 && (
					<Pagination className="justify-content-center mt-5">
						<Pagination.Prev disabled={page === 1} onClick={() => setPage(page - 1)} />
						{Array.from({ length: pages }, (_, i) => (
							<Pagination.Item key={i} active={page === i + 1} onClick={() => setPage(i + 1)}>
								{i + 1}
							</Pagination.Item>
						))}
						<Pagination.Next disabled={page === pages} onClick={() => setPage(page + 1)} />
					</Pagination>
				)}
			</Container>
		</>
	)
}

export default Rooms
