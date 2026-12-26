import { createBrowserRouter } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout/DashboardLayout";
import Dashboard from "../pages/Dashboard/Dashboard";
import NotFound from "../pages/NotFound/NotFound";
import Login from "../pages/Auth/Login/Login";
import ForgotPassword from "../pages/Auth/ForgotPassword/ForgotPassword";
import VerifyOtp from "../pages/Auth/VerifyOtp/VerifyOtp";
import Users from "../pages/Users/Users";
import AudioBooks from "../pages/AudioBooks/AudioBooks";
import Temple from "../pages/Temple/Temple";
import Food from "../pages/Food/Food";
import Course from "../pages/Course/Course";
import Video from "../pages/Video/Video";
import Ayurveda from "../pages/Ayurveda/Ayurveda";
import Emergency from "../pages/Emergency/Emergency";
import News from "../pages/News/News";
import Vastu from "../pages/Vastu/Vastu";
import VendorDetails from "../components/ShopPage/VendorSection/VendorDetails/VendorDetails";
import VendorsProducts from "../pages/Shop/VendorsProducts";
import UserDetails from "../pages/Users/UserDetails";
import Job from "../pages/Job/Job";
import PostJob from "../components/JobPage/PostJob/PostJob";
import JobApplications from "../pages/Job/JobApplications";
import Books from "../pages/Books/Books";
import Popup from "../pages/Popup/Popup";
import Consultants from "../pages/Consultants/Consultants";
import Consultations from "../pages/Consultations/Consultations";
import Subscriptions from "../pages/Subscriptions/Subscriptions";
import Chat from "../pages/Chat/Chat";
import Quiz from "../pages/Quiz/Quiz";
import DataCenter from "../pages/DataCenter/DataCenter";
import Projects from "../pages/Projects/Projects";
import Products from "../pages/Shop/Products";
import Vendors from "../pages/Shop/Vendors";
import Levels from "../pages/Quiz/Levels";
import AddOrEditLevel from "../pages/Quiz/AddOrEditLevel";
import Leaderboard from "../pages/Quiz/Leaderboard";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthLayout />,
    errorElement: <NotFound />,
    children: [
      {
        path: "/",
        element: <Login />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/verify-otp",
        element: <VerifyOtp />,
      },
    ],
  },
  {
    path: "dashboard",
    element: <DashboardLayout />,
    errorElement: <NotFound />,
    children: [
      {
        path: "home",
        element: <Dashboard />,
      },
      {
        path: "users",
        element: <Users />,
      },
      {
        path: "data-center",
        element: <DataCenter />,
      },
      {
        path: "user/:id",
        element: <UserDetails />,
      },
      {
        path: "audio-books",
        element: <AudioBooks />,
      },
      {
        path: "temple",
        element: <Temple />,
      },
      {
        path: "food",
        element: <Food />,
      },
      {
        path: "course",
        element: <Course />,
      },
      {
        path: "video",
        element: <Video />,
      },
      {
        path: "ayurveda",
        element: <Ayurveda />,
      },
      {
        path: "emergency",
        element: <Emergency />,
      },
      {
        path: "news",
        element: <News />,
      },
      {
        path: "vastu",
        element: <Vastu />,
      },
      
      {
        path: "shop/products",
        element: <Products />,
      },
      {
        path: "shop/vendors",
        element: <Vendors />,
      },
      {
        path: "vendor/:id",
        element: <VendorDetails />,
      },
      {
        path: "vendor-products/:id",
        element: <VendorsProducts />,
      },
      {
        path: "job",
        element: <Job />,
      },
      {
        path: "job/post",
        element: <PostJob />,
      },
      {
        path: "job/update/:jobId",
        element: <PostJob />,
      },
      {
        path: "job/applications/:jobId",
        element: <JobApplications />,
      },
      {
        path: "books",
        element: <Books />,
      },
      {
        path: "popup",
        element: <Popup />,
      },
      {
        path: "projects",
        element: <Projects />,
      },
      {
        path: "consultants",
        element: <Consultants />,
      },
      {
        path: "consultations",
        element: <Consultations />,
      },
      {
        path: "subscriptions",
        element: <Subscriptions />,
      },
      {
        path: "quiz",
        element: <Quiz />,
      },
      {
        path: "quiz/levels/:quizId",
        element: <Levels />,
      },
      {
        path: "quiz/level/add/:quizId",
        element: <AddOrEditLevel />,
      },
      {
        path: "quiz/level/update/:quizId",
        element: <AddOrEditLevel />,
      },
      {
        path: "quiz/leaderboard/:quizId",
        element: <Leaderboard />,
      },
      {
        path: "chat",
        element: <Chat />,
      },
    ],
  },
]);
