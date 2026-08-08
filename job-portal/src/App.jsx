import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import JobsPage from "./pages/JobsPage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import CompaniesPage from "./pages/CompaniesPage.jsx";
import PostJobPage from "./pages/PostJobPage.jsx";
import ApplicationsPage from "./pages/ApplicationsPage.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/post-job" element={<PostJobPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route
            path="*"
            element={
              <div className="state-message">Page not found.</div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
