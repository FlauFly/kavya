import { Routes, Route } from "react-router";
import { Home } from "./pages/Home";
import { WorksList } from "./pages/WorksList";
import { WorkDetail } from "./pages/WorkDetail";
import { SearchResults } from "./pages/SearchResults";
import { LogWorkPage } from "./pages/LogWorkPage";
import { AddWorkPage } from "./pages/AddWorkPage";
import { Layout } from "./components/Layout";
import { AuthorDetail } from "./pages/AuthorDetail";
import { SourceDetail } from "./pages/SourceDetail";
import { RequireAuth } from "./components/RequireAuth";
import { AuthPage } from "./pages/AuthPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/stories" element={<WorksList form="short_story" />} />
        <Route path="/poetry" element={<WorksList form="poetry" />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/works/:id" element={<WorkDetail />} />
        <Route path="/works/:id/log" element={<LogWorkPage />} />
        <Route path="/add" element={<AddWorkPage />} />
        <Route path="/authors/:id" element={<AuthorDetail />} />
        <Route path="/sources/:id" element={<SourceDetail />} />
        <Route path="/auth" element={<AuthPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/add" element={<AddWorkPage />} />
          <Route path="/works/:id/log" element={<LogWorkPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
