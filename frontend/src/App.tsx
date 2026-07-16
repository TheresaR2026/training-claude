import { Routes, Route } from "react-router-dom"
import { AppLayout } from "@/components/app-layout"
import { RaeumeFindenPage } from "@/pages/raeume-finden"
import { MeineBuchungenPage } from "@/pages/meine-buchungen"
import { BuchungDetailPage } from "@/pages/buchung-detail"

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<RaeumeFindenPage />} />
        <Route path="meine-buchungen" element={<MeineBuchungenPage />} />
        <Route path="meine-buchungen/:id" element={<BuchungDetailPage />} />
      </Route>
    </Routes>
  )
}

export default App
