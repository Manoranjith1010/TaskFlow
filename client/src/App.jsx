import React from "react";
import AuthScreen from "./components/AuthScreen";
import Dashboard from "./components/Dashboard";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <main className="grid min-h-screen place-items-center text-slate-500">Loading TaskFlow...</main>;
  return user ? <Dashboard /> : <AuthScreen />;
}
