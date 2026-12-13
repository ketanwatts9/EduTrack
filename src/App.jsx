import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense, useState, useCallback, useEffect } from 'react'

function lazyWithPreload(importer) {
  const Component = lazy(importer)
  Component.preload = importer
  return Component
}

// Public pages
const Home = lazyWithPreload(() => import('./pages/Home.jsx'))
const Courses = lazyWithPreload(() => import('./pages/Courses.jsx'))
const CourseDetails = lazyWithPreload(() => import('./pages/CourseDetails.jsx'))
const About = lazyWithPreload(() => import('./pages/About.jsx'))
const Login = lazyWithPreload(() => import('./pages/Login.jsx'))
const Register = lazyWithPreload(() => import('./pages/Register.jsx'))
const NotFound = lazyWithPreload(() => import('./pages/NotFound.jsx'))

// Student pages
const StudentDashboard = lazyWithPreload(() => import('./pages/student/StudentDashboard.jsx'))
const Payment = lazyWithPreload(() => import('./pages/student/Payment.jsx'))
const LearnCourse = lazyWithPreload(() => import('./pages/student/LearnCourse.jsx'))
const Certificate = lazyWithPreload(() => import('./pages/student/Certificate.jsx'))

// Instructor pages
const InstructorDashboard = lazyWithPreload(() => import('./pages/instructor/InstructorDashboard.jsx'))
const InstructorCourses = lazyWithPreload(() => import('./pages/instructor/InstructorCourses.jsx'))
const CreateCourse = lazyWithPreload(() => import('./pages/instructor/CreateCourse.jsx'))
const CurriculumBuilder = lazyWithPreload(() => import('./pages/instructor/CurriculumBuilder.jsx'))

// Admin pages
const AdminDashboard = lazyWithPreload(() => import('./pages/admin/AdminDashboard.jsx'))
const AdminUsers = lazyWithPreload(() => import('./pages/admin/AdminUsers.jsx'))
const AdminCourses = lazyWithPreload(() => import('./pages/admin/AdminCourses.jsx'))
const AdminEnrollments = lazyWithPreload(() => import('./pages/admin/AdminEnrollments.jsx'))

// Layout & protection
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import PublicLayout from './components/PublicLayout.jsx'
import LoadingSpinner from './components/LoadingSpinner.jsx'
import { AuthContext } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'

import { getUserFromStorage, saveUserToStorage, removeUserFromStorage } from './utils/storage.js'

const routeComponents = [
  Home,
  Courses,
  CourseDetails,
  About,
  Login,
  Register,
  NotFound,
  StudentDashboard,
  Payment,
  LearnCourse,
  Certificate,
  InstructorDashboard,
  InstructorCourses,
  CreateCourse,
  CurriculumBuilder,
  AdminDashboard,
  AdminUsers,
  AdminCourses,
  AdminEnrollments,
]

function App() {
  const [user, setUser] = useState(() => getUserFromStorage())

  const login = useCallback((userData) => {
    setUser(userData)
    saveUserToStorage(userData)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    removeUserFromStorage()
  }, [])

  // Sync across tabs
  useEffect(() => {
    const handler = () => setUser(getUserFromStorage())
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  // Preload route chunks after the first paint so later navigation feels instant
  useEffect(() => {
    const preloadRoutes = () => {
      routeComponents.forEach((Component) => Component.preload().catch(() => {}))
    }

    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(preloadRoutes, { timeout: 1000 })
      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = window.setTimeout(preloadRoutes, 200)
    return () => window.clearTimeout(timeoutId)
  }, [])

  const authValue = { user, login, logout }

  return (
    <AuthContext.Provider value={authValue}>
      <DataProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
            <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:courseId" element={<CourseDetails />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Student routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute roles={['student']}>
                  <DashboardLayout role="student" />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
            </Route>
            <Route
              path="/payment/:courseId"
              element={
                <ProtectedRoute roles={['student']}>
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/:courseId"
              element={
                <ProtectedRoute roles={['student']}>
                  <LearnCourse />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificate/:courseId"
              element={
                <ProtectedRoute roles={['student']}>
                  <Certificate />
                </ProtectedRoute>
              }
            />

            {/* Instructor routes */}
            <Route
              path="/instructor"
              element={
                <ProtectedRoute roles={['instructor']}>
                  <DashboardLayout role="instructor" />
                </ProtectedRoute>
              }
            >
              <Route index element={<InstructorDashboard />} />
              <Route path="courses" element={<InstructorCourses />} />
              <Route path="courses/create" element={<CreateCourse />} />
              <Route path="courses/:courseId/curriculum" element={<CurriculumBuilder />} />
            </Route>

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <DashboardLayout role="admin" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="enrollments" element={<AdminEnrollments />} />
            </Route>

            {/* Fallback */}
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </DataProvider>
    </AuthContext.Provider>
  )
}

export default App
