import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { Layout } from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Clients from "@/pages/Clients";
import Planner from "@/pages/Planner";
import Revisions from "@/pages/Revisions";
import Assets from "@/pages/Assets";
import Analytics from "@/pages/Analytics";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/revisions" element={<Revisions />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" theme="dark" toastOptions={{ style: { background: "#0A0A0A", border: "1px solid #27272A", color: "#fff" } }} />
    </div>
  );
}

export default App;
