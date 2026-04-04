import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {

    const navigate = useNavigate()

    const [form, setForm] = useState({
        email: '',
        firstname: "",
        lastname: "",
        password: ""
    })
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value })
    }

    const handleSubmit = (e) => {

        e.preventDefault();
        console.log(form)

        axios.post('http://localhost:3000/api/auth/register', {
            email: form.email,
            fullName: {
                firstName: form.firstname,
                lastName: form.lastname
            },
            password: form.password
        }, {
            withCredentials: true
        }).then((res) => {
            console.log(res);
            navigate('/');
        }).catch((err) => {
            console.log(err);
        }).finally(() => {
            setSubmitting(true)
        })

    }

    return (
        <div className='center-min-h-screen'>

            <div className="auth-card">

                <header className='auth-header'>
                    <h1 id='register-heading'>Create Account</h1>
                    <p className='auth-sub'>Join us and start exploring</p>
                </header>

                <form className='auth-form' onSubmit={handleSubmit}>

                    <div className='field-group'>
                        <label htmlFor='email'>Email</label>
                        <input type="email" id='email' name='email' placeholder='email@example.com' value={form.eamil} onChange={handleChange} required />
                    </div>

                    <div className="grid-2">

                        <div className="field-group">
                            <label htmlFor="firstname">First name</label>
                            <input id="firstname" name="firstname" placeholder="First Name" value={form.firstname} onChange={handleChange} required />
                        </div>

                        <div className="field-group">
                            <label htmlFor="lastname">Last name</label>
                            <input id="lastname" name="lastname" placeholder="Last Name" value={form.lastname} onChange={handleChange} required />
                        </div>

                    </div>

                    <div className="field-group">

                        <label htmlFor="password">Password</label>
                        <input id="password" name="password" type="password" placeholder="Create a password" value={form.password} onChange={handleChange} required minLength={6} />

                    </div>

                    <button type="submit" className="primary-btn" disabled={submitting}>
                        {submitting ? 'Creating...' : 'Create Account'}
                    </button>

                </form>

                <p className="auth-alt">Already have an account? <Link to="/login">Sign in</Link></p>

            </div>

        </div>
    )
}

export default Register