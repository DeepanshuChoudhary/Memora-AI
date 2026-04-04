import { BrowserRouter, Routes, Route } from 'react-router-dom'
import React from 'react'
import Home from './page/Home'
import Login from './page/Login'
import Register from './page/Register'

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Home />} />
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes