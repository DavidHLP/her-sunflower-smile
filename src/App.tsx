import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"
import { posts } from "./generated/content"
import { SiteProvider } from "./context/SiteContext"
import { Layout } from "./components/Layout"
import { HomePage } from "./pages/HomePage"
import { ArticlesPage } from "./pages/ArticlesPage"
import { ProjectsPage } from "./pages/ProjectsPage"
import { AboutPage } from "./pages/AboutPage"
import { PostPage } from "./pages/PostPage"

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      requestAnimationFrame(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView()
      })
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    }
  }, [pathname, hash])

  return null
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="index.html" element={<HomePage />} />
            <Route path="articles" element={<ArticlesPage />} />
            <Route path="articles.html" element={<ArticlesPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects.html" element={<ProjectsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="about.html" element={<AboutPage />} />
            {posts.map(post => (
              <Route key={`${post.slug}-html`} path={post.url} element={<PostPage post={post} />} />
            ))}
            {posts.map(post => (
              <Route key={post.slug} path={post.slug} element={<PostPage post={post} />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  )
}
