
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import MainPage from './components/MainPage/MainPage';
import LoginPage from './components/LoginPage/LoginPage';
import RegisterPage from './components/RegisterPage/RegisterPage';
import SearchPage from './components/SearchPage/SearchPage';
import Profile from './components/Profile/Profile';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Navbar from './components/Navbar/Navbar';

function App() {

    return (
        <>
            <Navbar />

            <Routes>
                {/* Main Page */}
                <Route path="/" element={<MainPage />} />
                <Route path="/app" element={<MainPage />} />

                {/* Login Page */}
                <Route path="/app/login" element={<LoginPage />} />

                {/* Register Page */}
                <Route path="/app/register" element={<RegisterPage />} />

                {/* Search Page */}
                <Route path="/app/search" element={<SearchPage />} />

                {/* Profile Page */}
                <Route path="/app/profile" element={<Profile />} />

            </Routes>
        </>
    );
}

export default App;
