import type React from "react";
import { AuthProvider } from "./context/authContext";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { DoctorPage } from "./pages/doctor";
import { PatientPage} from "./pages/patient";
import { AppointmentPage} from "./pages/appointment";
import { AppSidebar } from "./components/AppSidebar";

const DashboardLayout: React.FC<{children: React.ReactNode}> = ({children}) => {

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <AppSidebar/>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
      <Routes>
        {/* Public login Route */}
        <Route path ="/" element= {<DashboardLayout><DoctorPage/></DashboardLayout>}/>
        <Route path="/login" element= {<Login/>} />
        <Route path="/signup" element= {<Signup/>}/>

        <Route path="/doctors" element= {<DashboardLayout><DoctorPage/></DashboardLayout>}/>
        <Route path ="/patients" element={<DashboardLayout><PatientPage/></DashboardLayout>}/>
        <Route path="/appointments" element={<DashboardLayout><AppointmentPage/></DashboardLayout>}/>

        
        <Route path="*" element={<Navigate to = "/" replace />} />
      </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
export default App;