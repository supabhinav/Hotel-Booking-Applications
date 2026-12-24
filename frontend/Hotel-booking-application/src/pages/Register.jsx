import { useState } from "react"
import { Col, Form, Row, Spinner } from "react-bootstrap"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { registerUser } from "../api"
import { ErrorMessage } from "../components/ui"
import { AuthLayout } from "./Login"

const Register = () => {
	const navigate = useNavigate()
	const location = useLocation()
	const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" })
	const [fieldErrors, setFieldErrors] = useState({})
	const [error, setError] = useState("")
	const [submitting, setSubmitting] = useState(false)

	const update = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value })
		setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
		setError("")
	}

	const validate = () => {
		const fe = {}
		if (!form.firstName.trim()) fe.firstName = "Required"
		if (!form.lastName.trim()) fe.lastName = "Required"
		if (!/^\S+@\S+\.\S+$/.test(form.email)) fe.email = "Enter a valid email address"
		if (form.password.length < 8) fe.password = "Use at least 8 characters"
		setFieldErrors(fe)
		return Object.keys(fe).length === 0
	}

	const submit = async (e) => {
		e.preventDefault()
		if (!validate()) return
		setSubmitting(true)
		try {
			await registerUser(form)
			navigate("/login", { replace: true, state: { ...location.state, registered: true } })
		} catch (err) {
			setError(err.message)
			if (err.fieldErrors) setFieldErrors(err.fieldErrors)
		} finally {
			setSubmitting(false)
		}
	}

	const field = (name, label, props = {}) => (
		<Form.Group className="mb-3">
			<Form.Label htmlFor={name}>{label}</Form.Label>
			<Form.Control id={name} name={name} value={form[name]} onChange={update} isInvalid={!!fieldErrors[name]} {...props} />
			<Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
		</Form.Group>
	)

	return (
		<AuthLayout title="Create your account" subtitle="It takes less than a minute.">
			<ErrorMessage>{error}</ErrorMessage>
			<Form onSubmit={submit} noValidate>
				<Row>
					<Col sm={6}>{field("firstName", "First name", { autoComplete: "given-name" })}</Col>
					<Col sm={6}>{field("lastName", "Last name", { autoComplete: "family-name" })}</Col>
				</Row>
				{field("email", "Email", { type: "email", autoComplete: "email" })}
				{field("password", "Password", { type: "password", autoComplete: "new-password" })}
				<button type="submit" className="btn btn-navy w-100 mt-2" disabled={submitting}>
					{submitting ? <Spinner size="sm" /> : "Create account"}
				</button>
			</Form>
			<p className="text-center text-muted-lh mt-4 mb-0">
				Already have an account? <Link to="/login" state={location.state}>Log in</Link>
			</p>
		</AuthLayout>
	)
}

export default Register
