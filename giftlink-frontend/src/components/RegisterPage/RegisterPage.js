
import React, { useState } from 'react';
import './RegisterPage.css';

import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function RegisterPage() {

    // Create state variables for registration details
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Task 4: Include a state for error message
    const [showerr, setShowerr] = useState('');

    // Task 5: Create navigate and setIsLoggedIn
    const navigate = useNavigate();
    const { setIsLoggedIn } = useAppContext();

    // Handle Register button click
    const handleRegister = async () => {
        try {
            // Step 1: Implement API call
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/register`,
                {
                    // Task 6: Set method
                    method: 'POST',

                    // Task 7: Set headers
                    headers: {
                        'content-type': 'application/json',
                    },

                    // Task 8: Set body to send user details
                    body: JSON.stringify({
                        firstName: firstName,
                        lastName: lastName,
                        email: email,
                        password: password
                    })
                }
            );

            // Step 2: Access data coming from fetch API
            const json = await response.json();

            // Task 3: Check registration response
            if (response.ok && json.authtoken) {

                // Task 2: Set user details in session storage
                sessionStorage.setItem('auth-token', json.authtoken);
                sessionStorage.setItem('name', firstName);
                sessionStorage.setItem('email', json.email);

                // Task 3: Set user as logged in
                setIsLoggedIn(true);

                // Task 4: Navigate to MainPage
                navigate('/app');

            } else {
                // Task 5: Set error message
                setShowerr(
                    json.error ||
                    json.message ||
                    'Registration failed. Please try again.'
                );
            }

        } catch (e) {
            console.log("Error fetching details: " + e.message);
            setShowerr("Unable to register. Please try again.");
        }
    };

    return (
        <div className="container-fluid mt-5 px-3 px-md-4">
            <div className="row justify-content-center">
                <div className="col-12 col-md-10 col-lg-9 col-xl-8">

                    <div className="register-card p-4 border rounded">

                        <h2 className="text-center mb-4 font-weight-bold">
                            Register
                        </h2>

                        {/* First Name */}
                        <div className="mb-4">
                            <label htmlFor="firstName" className="form-label">
                                First Name
                            </label>

                            <input
                                id="firstName"
                                type="text"
                                className="form-control"
                                placeholder="Enter your first name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                        </div>

                        {/* Last Name */}
                        <div className="mb-4">
                            <label htmlFor="lastName" className="form-label">
                                Last Name
                            </label>

                            <input
                                id="lastName"
                                type="text"
                                className="form-control"
                                placeholder="Enter your last name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </div>

                        {/* Email */}
                        <div className="mb-4">
                            <label htmlFor="email" className="form-label">
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                className="form-control"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            {/* Task 6: Display registration error */}
                            <div className="text-danger">
                                {showerr}
                            </div>
                        </div>

                        {/* Password */}
                        <div className="mb-4">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                className="form-control"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        {/* Register Button */}
                        <button
                            className="btn btn-primary w-100 mb-3"
                            onClick={handleRegister}
                        >
                            Register
                        </button>

                        {/* Login Navigation */}
                        <p className="mt-4 text-center">
                            Already a member?{' '}
                            <a href="/app/login" className="text-primary">
                                Login
                            </a>
                        </p>

                    </div>

                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
