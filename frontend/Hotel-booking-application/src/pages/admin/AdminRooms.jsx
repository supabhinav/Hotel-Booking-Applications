import { useEffect, useMemo, useState } from "react"
import { Form, InputGroup, Modal, Spinner, Table } from "react-bootstrap"
import { FaEdit, FaPlus, FaSearch, FaTrashAlt } from "react-icons/fa"
import { addRoom, deleteRoom, getAllRooms, updateRoom } from "../../api"
import { EmptyState, ErrorMessage, Loader, RoomImage } from "../../components/ui"
import { formatPrice } from "../../utils/format"

const emptyForm = { roomType: "", roomPrice: "", photo: null }

const RoomFormModal = ({ room, types, onClose, onSaved }) => {
	const editing = Boolean(room?.id)
	const [form, setForm] = useState(editing ? { roomType: room.roomType, roomPrice: room.roomPrice, photo: null } : emptyForm)
	const [preview, setPreview] = useState(editing && room.photo ? `data:image/jpeg;base64,${room.photo}` : "")
	const [error, setError] = useState("")
	const [saving, setSaving] = useState(false)

	useEffect(() => () => preview.startsWith("blob:") && URL.revokeObjectURL(preview), [preview])

	const choosePhoto = (e) => {
		const file = e.target.files[0]
		if (!file) return
		if (file.size > 2 * 1024 * 1024) return setError("Photos must be 2 MB or smaller.")
		setForm({ ...form, photo: file })
		setPreview(URL.createObjectURL(file))
		setError("")
	}

	const save = async (e) => {
		e.preventDefault()
		if (!form.roomType.trim()) return setError("Enter a room type.")
		if (!(Number(form.roomPrice) > 0)) return setError("Enter a nightly price above zero.")
		setSaving(true)
		try {
			editing ? await updateRoom(room.id, form) : await addRoom(form)
			onSaved(editing ? "Room updated." : "Room added.")
		} catch (err) {
			setError(err.message)
		} finally {
			setSaving(false)
		}
	}

	return (
		<Modal show onHide={onClose} centered>
			<Form onSubmit={save}>
				<Modal.Header closeButton><Modal.Title className="display-font">{editing ? "Edit room" : "Add a room"}</Modal.Title></Modal.Header>
				<Modal.Body>
					<ErrorMessage>{error}</ErrorMessage>
					<Form.Group className="mb-3">
						<Form.Label htmlFor="roomType">Room type</Form.Label>
						<Form.Control id="roomType" list="room-types" value={form.roomType} onChange={(e) => setForm({ ...form, roomType: e.target.value })} placeholder="e.g. Deluxe King" />
						<datalist id="room-types">{types.map((t) => <option key={t} value={t} />)}</datalist>
						<Form.Text>Pick an existing type or type a new one.</Form.Text>
					</Form.Group>
					<Form.Group className="mb-3">
						<Form.Label htmlFor="roomPrice">Price per night</Form.Label>
						<Form.Control id="roomPrice" type="number" min={1} step="0.01" value={form.roomPrice} onChange={(e) => setForm({ ...form, roomPrice: e.target.value })} />
					</Form.Group>
					<Form.Group>
						<Form.Label htmlFor="photo">Photo {editing && <span className="text-muted-lh fw-normal">(leave empty to keep the current one)</span>}</Form.Label>
						<Form.Control id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
						{preview && <img src={preview} alt="Room preview" className="rounded-3 mt-3 w-100" style={{ aspectRatio: "4 / 3", objectFit: "cover" }} />}
					</Form.Group>
				</Modal.Body>
				<Modal.Footer>
					<button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
					<button type="submit" className="btn btn-navy" disabled={saving}>{saving ? <Spinner size="sm" /> : editing ? "Save changes" : "Add room"}</button>
				</Modal.Footer>
			</Form>
		</Modal>
	)
}

const AdminRooms = () => {
	const [rooms, setRooms] = useState(null)
	const [error, setError] = useState("")
	const [notice, setNotice] = useState("")
	const [query, setQuery] = useState("")
	const [editing, setEditing] = useState(null)

	const load = () => {
		setError("")
		getAllRooms().then(setRooms).catch((e) => setError(e.message))
	}
	useEffect(load, [])

	const types = useMemo(() => [...new Set((rooms || []).map((r) => r.roomType))].sort(), [rooms])
	const visible = (rooms || []).filter((r) => r.roomType.toLowerCase().includes(query.toLowerCase()))

	const remove = async (room) => {
		if (!window.confirm(`Delete room #${room.id} (${room.roomType})? Its bookings will be deleted too.`)) return
		try {
			await deleteRoom(room.id)
			setNotice(`Room #${room.id} deleted.`)
			load()
		} catch (e) {
			setError(e.message)
		}
	}

	return (
		<>
			<div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
				<div>
					<div className="eyebrow mb-1">Inventory</div>
					<h2 className="mb-0">Rooms</h2>
				</div>
				<button className="btn btn-gold d-flex align-items-center gap-2" onClick={() => setEditing({})}><FaPlus /> Add room</button>
			</div>

			<ErrorMessage onRetry={load}>{error}</ErrorMessage>
			{notice && <div className="alert alert-success rounded-3">{notice}</div>}

			<div className="lh-card">
				<div className="p-3 border-bottom">
					<InputGroup style={{ maxWidth: 320 }}>
						<InputGroup.Text className="bg-white"><FaSearch className="text-muted-lh" /></InputGroup.Text>
						<Form.Control placeholder="Search by room type" value={query} onChange={(e) => setQuery(e.target.value)} />
					</InputGroup>
				</div>
				{rooms === null ? (
					<Loader />
				) : visible.length === 0 ? (
					<EmptyState title="No rooms found" action={<button className="btn btn-navy" onClick={() => setEditing({})}>Add your first room</button>} />
				) : (
					<div className="table-responsive">
						<Table className="lh-table">
							<thead><tr><th style={{ width: 90 }}>Photo</th><th>ID</th><th>Room type</th><th>Price / night</th><th className="text-end">Actions</th></tr></thead>
							<tbody>
								{visible.map((room) => (
									<tr key={room.id}>
										<td><div style={{ width: 72 }} className="rounded-2 overflow-hidden"><RoomImage photo={room.photo} alt={room.roomType} className="room-img d-block w-100" /></div></td>
										<td className="text-muted-lh">#{room.id}</td>
										<td className="fw-semibold">{room.roomType}</td>
										<td>{formatPrice(room.roomPrice)}</td>
										<td className="text-end text-nowrap">
											<button className="btn btn-sm btn-ghost me-2" onClick={() => setEditing(room)} aria-label={`Edit room ${room.id}`}><FaEdit /> Edit</button>
											<button className="btn btn-sm btn-danger-soft" onClick={() => remove(room)} aria-label={`Delete room ${room.id}`}><FaTrashAlt /></button>
										</td>
									</tr>
								))}
							</tbody>
						</Table>
					</div>
				)}
			</div>

			{editing && (
				<RoomFormModal
					room={editing}
					types={types}
					onClose={() => setEditing(null)}
					onSaved={(msg) => {
						setEditing(null)
						setNotice(msg)
						load()
					}}
				/>
			)}
		</>
	)
}

export default AdminRooms
