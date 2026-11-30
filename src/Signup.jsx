import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    user_name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSignup(event) {
    event.preventDefault()
    setError('')

    if (!form.user_name || !form.email || !form.password || !form.confirmPassword) {
      setError('Enter all fields')
      return
    }

    if (form.user_name.length < 3 || form.user_name.length > 20) {
      setError('User name should be between 3 and 20 characters')
      return
    }

    if (!form.email.endsWith('@gmail.com')) {
      setError('Use a Gmail address')
      return
    }

    if (form.password.length < 6) {
      setError('Password should have at least 6 characters')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password do not match')
      return
    }

    try {
      const response = await fetch('http://localhost:8080/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: form.user_name,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.message)
        return
      }

      navigate('/')
    } catch {
      setError('Cannot connect to server. Is the Java backend running?')
    }
  }

  return (
    <div className="auth-page signup-page">
      <div className="auth-card signup-card">
        <h1 className="auth-title">Sign up</h1>

        <p className="message error-message">{error}</p>

        <form onSubmit={handleSignup} className="auth-form">
          <input
            className="text-input"
            name="user_name"
            type="text"
            placeholder="Enter your name"
            value={form.user_name}
            onChange={handleChange}
          />

          <input
            className="text-input"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
          />

          <input
            className="text-input"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
          />

          <input
            className="text-input"
            name="confirmPassword"
            type="password"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          <button className="button button-accent auth-button" type="submit">
            Submit
          </button>
        </form>

        <div className="auth-link">
          Have an account?{' '}
          <button type="button" onClick={() => navigate('/')}>
            Login
          </button>
        </div>
      </div>
    </div>
  )
}

export default Signup
