import { useCallback, useEffect, useMemo, useState } from "react"
import jwt_decode from "jwt-decode"
import { AUTH_EXPIRED_EVENT, TOKEN_KEY } from "../api/client"

import { AuthContext } from "./useAuth"

const readUser = (token) => {
	if (!token) return null
	try {
		const claims = jwt_decode(token)
		if (claims.exp && claims.exp * 1000 < Date.now()) return null
		return { email: claims.sub, roles: claims.roles || [], expiresAt: claims.exp * 1000 }
	} catch {
		return null
	}
}

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(() => {
		const u = readUser(localStorage.getItem(TOKEN_KEY))
		if (!u) localStorage.removeItem(TOKEN_KEY)
		return u
	})
	const [sessionExpired, setSessionExpired] = useState(false)

	const login = useCallback((token) => {
		localStorage.setItem(TOKEN_KEY, token)
		setUser(readUser(token))
		setSessionExpired(false)
	}, [])

	const logout = useCallback(() => {
		localStorage.removeItem(TOKEN_KEY)
		setUser(null)
	}, [])

	// Log out when the API says the token is no longer valid, or when it expires.
	useEffect(() => {
		const onExpired = () => {
			logout()
			setSessionExpired(true)
		}
		window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
		let timer
		if (user?.expiresAt) timer = setTimeout(onExpired, Math.max(0, user.expiresAt - Date.now()))
		return () => {
			window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
			clearTimeout(timer)
		}
	}, [user, logout])

	const value = useMemo(
		() => ({
			user,
			isAdmin: !!user?.roles?.includes("ROLE_ADMIN"),
			login,
			logout,
			sessionExpired,
			clearSessionExpired: () => setSessionExpired(false)
		}),
		[user, login, logout, sessionExpired]
	)

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

