import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Acerca     from './Acerca';
import Landing    from './Landing';
import Login      from './Login';
import Panel      from './Panel';
import Privacidad from './Privacidad';
import Terminos   from './Terminos';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"           element={<Landing />} />
        <Route path="/acerca"     element={<Acerca />} />
        <Route path="/login"      element={<Login />} />
        <Route path="/registro"   element={<Login initialMode="register" />} />
        <Route path="/panel"      element={<Panel />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos"   element={<Terminos />} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
