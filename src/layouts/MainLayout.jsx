import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";

export default function MainLayout() {
  return (
    <div style={styles.container}>
      {/* Sidebar kiri */}
      <Sidebar />

      {/* Konten kanan */}
      <div style={styles.mainContent}>
        <Navbar />
        
        {/* Halaman muncul di sini */}
        <div style={styles.pageContent}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f5f6fa",
  },
  mainContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  pageContent: {
    padding: "20px",
  },
};
