import './App.css';
import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/home/Home';
import RegistrationForm from './pages/Register/Register';
import LoginForm from './pages/login/login';
import ForgetPasswordForm from './pages/ForgetPassword/ForgetPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import CoursePage from './pages/CoursePage';
import CourseDetailPage from './components/CourseDetailPage';
import ProjectPage from './pages/ProjectPage';
import ProjectDetail from './pages/ProjectDetail';
import JobPage from './pages/job/JobPage';
import JobDetailPage from './pages/job/JobDetailPage';
import CreateJob from './pages/job/CreateJob';
import EditJob from './pages/job/EditJob';
import MailPage from './pages/MailPage';

const App = () => {
  return (
    <BrowserRouter>
      <RouteHandler />
    </BrowserRouter>
  );
};

const RouteHandler = () => {
  const location = useLocation();
  const isInPage = location.pathname;
  const page = ['/', '/login', '/register', '/reset-password'];
  const [myCourses, setMyCourses] = React.useState([]);

  const [courses, setCourses] = React.useState([]);
  return (
    <div>
      {!page.includes(isInPage) && <Navbar />}
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/login' element={<LoginForm />} />
        <Route path='/register' element={<RegistrationForm />} />
        <Route path='/reset-password' element={<ForgetPasswordForm />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route
          path='/courses'
          element={
            <CoursePage
              courses={courses}
              setCourses={setCourses}
              myCourses={myCourses}
              setMyCourses={setMyCourses}
            />
          }
        />
        <Route
          path='/course/:courseId'
          element={
            <CourseDetailPage
              courses={courses}
              myCourses={myCourses}
              setMyCourses={setMyCourses}
            />
          }
        />
        <Route path='/projects' element={<ProjectPage />} />
        <Route path='/projects/:pid' element={<ProjectDetail />} />
        <Route path='/jobs' element={<JobPage />} />
        <Route path='/jobs/:jobId' element={<JobDetailPage />} />
        <Route path='/jobs/create' element={<CreateJob />} />
        <Route path='/jobs/edit/:jobId' component={<EditJob />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/mail' element={<MailPage />} />
      </Routes>
    </div>
  );
};

export default App;
