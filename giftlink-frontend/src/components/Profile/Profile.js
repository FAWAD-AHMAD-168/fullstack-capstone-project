
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './Profile.css';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';

const Profile = () => {
    const [userDetails, setUserDetails] = useState({});
    const [updatedDetails, setUpdatedDetails] = useState({});
    const { setUserName } = useAppContext();

    const [changed, setChanged] = useState("");
    const [messageType, setMessageType] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [editMode, setEditMode] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const authtoken = sessionStorage.getItem("auth-token");

        if (!authtoken) {
            navigate("/app/login");
        } else {
            fetchUserProfile();
        }
    }, [navigate]);

    // Fetch user details from session storage
    const fetchUserProfile = async () => {
        try {
            const email = sessionStorage.getItem("email");
            const name = sessionStorage.getItem("name");

            const storedUserDetails = {
                name: name || "",
                email: email || ""
            };

            setUserDetails(storedUserDetails);
            setUpdatedDetails(storedUserDetails);

        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    // Enable edit mode
    const handleEdit = () => {
        setChanged("");
        setEditMode(true);
        setUpdatedDetails({ ...userDetails });
    };

    // Handle input changes
    const handleInputChange = (e) => {
        setUpdatedDetails({
            ...updatedDetails,
            [e.target.name]: e.target.value
        });
    };

    // Update user profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        setChanged("");
        setMessageType("");

        try {
            const authtoken = sessionStorage.getItem("auth-token");
            const email = sessionStorage.getItem("email");

            if (!authtoken || !email) {
                navigate("/app/login");
                return;
            }

            if (!updatedDetails.name || !updatedDetails.name.trim()) {
                setChanged("Please enter your name.");
                setMessageType("error");
                return;
            }

            setIsSaving(true);

            const payload = {
                name: updatedDetails.name.trim()
            };

            console.log("Sending profile update:", payload);

            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/update`,
                {
                    method: "PUT",
                    headers: {
                        "Authorization": `Bearer ${authtoken}`,
                        "Content-Type": "application/json",
                        "Email": email
                    },
                    body: JSON.stringify(payload)
                }
            );

            // Read server response
            const responseText = await response.text();

            let data = {};

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                data = { error: responseText };
            }

            console.log("Backend response:", data);

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    `Request failed with status ${response.status}`
                );
            }

            // Update AppContext
            setUserName(updatedDetails.name.trim());

            // Update session storage
            sessionStorage.setItem("name", updatedDetails.name.trim());

            // Update displayed profile
            const newDetails = {
                name: updatedDetails.name.trim(),
                email: email
            };

            setUserDetails(newDetails);
            setUpdatedDetails(newDetails);

            // Exit edit mode
            setEditMode(false);

            // Show success message
            setChanged("Profile updated successfully!");
            setMessageType("success");

        } catch (error) {
            console.error("Error updating profile:", error);

            setChanged(
                error.message || "Something went wrong while updating your profile."
            );

            setMessageType("error");

        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="profile-container">

            {editMode ? (

                <form onSubmit={handleSubmit}>

                    <h2>Edit Profile</h2>

                    <label>
                        Email

                        <input
                            type="email"
                            name="email"
                            value={userDetails.email || ""}
                            disabled
                        />
                    </label>

                    <label>
                        Name

                        <input
                            type="text"
                            name="name"
                            value={updatedDetails.name || ""}
                            onChange={handleInputChange}
                            required
                        />
                    </label>

                    <button type="submit" disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save"}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setEditMode(false);
                            setUpdatedDetails({ ...userDetails });
                            setChanged("");
                        }}
                        disabled={isSaving}
                    >
                        Cancel
                    </button>

                </form>

            ) : (

                <div className="profile-details">

                    <h1>Hi, {userDetails.name}</h1>

                    <p>
                        <b>Email:</b> {userDetails.email}
                    </p>

                    <button onClick={handleEdit}>
                        Edit
                    </button>

                </div>

            )}

            {/* Success and error messages */}
            {changed && (
                <div
                    style={{
                        marginTop: "15px",
                        padding: "12px",
                        borderRadius: "5px",
                        color: messageType === "success" ? "green" : "red",
                        backgroundColor: messageType === "success"
                            ? "#e6ffed"
                            : "#ffe6e6",
                        fontWeight: "bold"
                    }}
                >
                    {changed}
                </div>
            )}

        </div>
    );
};

export default Profile;
