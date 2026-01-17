import {Suspense, lazy} from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import {AuthProvider} from "./contexts/AuthContext";
import PrivateRoute from "./routers/PrivateRoute";
import AuthLayout from "./layouts/AuthLayout";

const Layout = lazy(() => import("./layouts/Layout"));
const LMSHome = lazy(() => import("./pages/LmsHomePage"));
const Course = lazy(() => import("./pages/CoursePage"));
const CourseFileManagement = lazy(() => import("./sections/course/course-weeks/file-management/file-management"));
const CourseDetailsPage = lazy(() => import("./sections/course/course-details"));
const AssignmentSubmissionDetail = lazy(() => import("./sections/course/course-details/assignment/AssignmentSubmissionDetail"));
const AssignmentSubmissionDetailTeacher = lazy(() => import("./sections/course/course-details/assignment/AssignmentSubmissionDetailTeacher"));
const CourseWeekDetail = lazy(() => import("./sections/course/course-week-detail"));
const Post = lazy(() => import("./pages/post"));
const PostDetail = lazy(() => import("./sections/posts/post-detail"));
const Roster = lazy(() => import("./pages/roster"));
const Grading = lazy(() => import("./pages/Grading"));
const Profile = lazy(() => import("./pages/profile"));
const CourseEditPage = lazy(() => import("./pages/CourseEditPage"));
const CreateContent = lazy(() => import("./sections/dashboard/new-content/create-content"));
const CreateGroup = lazy(() => import("./sections/roster/createGroup"));
const Chat = lazy(() => import("./pages/chat"));
const AIBot = lazy(() => import("./pages/aibot"));
const Settings = lazy(() => import("./pages/settings"));
const Login = lazy(() => import("./pages/login/LoginView"));
const Signup = lazy(() => import("./pages/signup/SignUpView"));
const LinkedinReRouteHandler = lazy(() => import("./pages/rerouteHandler/LinkedinReRouteHandler"));
const SignupSocialMedia = lazy(() => import("./pages/Signup-socialmedia"));
const GoogleReRouteHandler = lazy(() => import("./pages/rerouteHandler/GoogleReRouteHandler"));
const MicrosoftRerouteHandler = lazy(() => import("./pages/rerouteHandler/MicrosoftReRouteHandler"));
const FacebookReRouteHandler = lazy(() => import("./pages/rerouteHandler/FacebookReRouteHandler"))
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"))

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Suspense>
          <Routes>
            <Route path="/login"
                   element={
                     <AuthLayout>
                       <Login/>
                     </AuthLayout>
                   }
            />
            
            <Route path="/signup"
                   element={
                     <AuthLayout>
                       <Signup/>
                     </AuthLayout>
                   }
            />
            
            <Route path="/signupsocialmedia"
                   element={
                     <AuthLayout>
                       <SignupSocialMedia/>
                     </AuthLayout>
                   }
            />
            
            <Route path="/forgotpassword"
                   element={
                     <AuthLayout>
                       <ForgotPassword/>
                     </AuthLayout>
                   }
            />
            
            <Route path="login/oauth2/code/microsoft"
                   element={
                     <Suspense fallback={<div>Loading...</div>}>
                       <MicrosoftRerouteHandler/>
                     </Suspense>
                   }
            />
            <Route path="login/oauth2/code/google"
                   element={
                     <Suspense fallback={<div>Loading...</div>}>
                       <GoogleReRouteHandler/>
                     </Suspense>
                   }
            />
            <Route path="login/oauth2/code/linkedin"
                   element={
                     <Suspense fallback={<div>Loading...</div>}>
                       <LinkedinReRouteHandler/>
                     </Suspense>
                   }
            />
            <Route path="login/oauth2/code/facebook"
                   element={
                     <Suspense fallback={<div>Loading...</div>}>
                       <FacebookReRouteHandler/>
                     </Suspense>
                   }
            />
            
            <Route path="/" element={<PrivateRoute><Layout/></PrivateRoute>}>
              <Route index element={<LMSHome/>}/>
              <Route path="course" element={<Course/>}/>
              <Route path="course/:courseId" element={<CourseDetailsPage/>}/>
              <Route path="course/:courseId/assignment/:assignmentId/submission"
                     element={<AssignmentSubmissionDetail/>}/>
              <Route path="/course/:courseId/assignment/:assignmentId/submission/teacher"
                     element={<AssignmentSubmissionDetailTeacher/>}/>
              <Route path="course/:courseId/file-management" element={<CourseFileManagement/>}/>
              <Route path="course/:courseId/:folderId/:materialId" element={<CourseWeekDetail/>}/>
              <Route path="post" element={<Post/>}/>
              <Route path="post/:postId" element={<PostDetail/>}/>
              <Route path="roster" element={<Roster/>}/>
              <Route path="roster/:courseId" element={<Roster/>}/>
              <Route path="grading" element={<Grading/>}/>
              <Route path="profile" element={<Profile/>}/>
              <Route path="course/add-content/:courseId?" element={<CourseEditPage/>}/>
              <Route path="create/:contentType" element={<CreateContent/>}/>
              <Route path="roster/create" element={<CreateGroup/>}/>
              <Route path="chat" element={<Chat/>}/>
              <Route path="aibot" element={<AIBot/>}/>
              <Route path="settings" element={<Settings/>}/>
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
};

export default App;