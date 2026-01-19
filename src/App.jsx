import React, { useState, useEffect } from "react";
import "./App.css";
import SignUpForm from "./SignUpForm";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Login from "./login";
import Navbar from "./assets/components/Navbar";
import Home from "./pages/Home";
import Library from "./pages/Library";
import MyBooks from "./pages/MyBooks";
import Profile from "./pages/Profile";
import AdminUpload from "./pages/AdminUpload";
import Reader from "./pages/Reader";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

// Layout component to conditionally show Navbar
const Layout = ({ children, user }) => {
  const location = useLocation();
  const authPages = ["/login", "/signup"];
  const showNavbar =
    !authPages.includes(location.pathname) &&
    !location.pathname.startsWith("/reader/");

  return (
    <>
      {showNavbar && <Navbar user={user} />}
      {children}
    </>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-white/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Layout user={user}>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/signup" element={<SignUpForm />} />
          <Route path="/login" element={<Login />} />
          <Route path="/library" element={<Library />} />
          <Route path="/my-books" element={<MyBooks user={user} />} />
          <Route path="/profile" element={<Profile user={user} />} />
          <Route path="/admin/upload" element={<AdminUpload user={user} />} />
          <Route path="/reader/:bookId" element={<Reader user={user} />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
