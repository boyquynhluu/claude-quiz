import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AttemptPage from './pages/AttemptPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ResultPage from './pages/ResultPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import StudyPage from './pages/StudyPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="attempts/:id" element={<AttemptPage />} />
        <Route path="attempts/:id/result" element={<ResultPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="study" element={<StudyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
