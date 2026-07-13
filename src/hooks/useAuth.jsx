import { jwtDecode } from "jwt-decode";

export default function useAuth() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return {
        token,
        user: jwtDecode(token),
    };
}