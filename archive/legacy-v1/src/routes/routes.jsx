import { createBrowserRouter } from "react-router-dom";
import { lazy } from "react";
import App from "../App";
import Layout from "../layout/Layout";
import AdminLayout from "../admin/layout/AdminLayout";
import AdminRoute from "../admin/components/AdminRoute";

const Login = lazy(() => import("../auth/Login"));
const SignUp = lazy(() => import("../auth/SignUp"));
const ForgotPassword = lazy(() => import("../auth/ForgotPassword"));
const Home = lazy(() => import("../pages/Home"));
const ListYourPG = lazy(() => import("../pages/ListYourPG"));
const Pg = lazy(() => import("../components/Pg"));
const HelpCenter = lazy(() => import("../pages/HelpCenter"));
const Profile = lazy(() => import("../pages/profile/Profile"));
const SavedPGs = lazy(() => import("../pages/SavedPGs"));
const PGComparison = lazy(() => import("../pages/PGComparison"));
const RoommateFinder = lazy(() => import("../pages/RoommateFinder"));
const RoommateProfile = lazy(() => import("../pages/RoommateProfile"));
const MyComplaints = lazy(() => import("../pages/MyComplaints"));
const PGDetailsPage = lazy(() => import("../pages/PGDetailsPage"));

const DashboardOverview = lazy(() => import("../admin/pages/DashboardOverview"));
const AdminPGs = lazy(() => import("../admin/pages/AdminPGs"));
const AdminUsers = lazy(() => import("../admin/pages/AdminUsers"));
const AdminComplaints = lazy(() => import("../admin/pages/AdminComplaints"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/auth/login",
        element: <Login />,
      },
      {
        path: "/auth/sign-up",
        element: <SignUp />,
      },
      {
        path: "/auth/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path:'/help-center',
        element: <HelpCenter />
      },
      {
        path: '/list-your-pg',
        element: <ListYourPG />
      },
      {
        path: "/pg",
        element: <Pg />,
      },
      {
        path: "/pg/:id",
        element: <PGDetailsPage />,
      },
      {
        path: "/profile",
        element: <Profile />,
      },
      {
        path: "/saved-pgs",
        element: <SavedPGs />,
      },
      {
        path: "/compare-pgs",
        element: <PGComparison />,
      },
      {
        path: "/find-roommates",
        element: <RoommateFinder />,
      },
      {
        path: "/roommates",
        element: <RoommateFinder />, // Alternatively use Navigate from react-router-dom
      },
      {
        path: "/my-roommate-profile",
        element: <RoommateProfile />,
      },
      {
        path: "/my-complaints",
        element: <MyComplaints />,
      },
      {
        path: "*",
        element: (
          <div className="p-4 text-center text-red-600 font-bold text-2xl h-screen flex justify-center items-center">
            404 - Page Not Found (React Router)
          </div>
        ),
      },
    ],
  },
  {
    path: "/admin",
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardOverview />,
      },
      {
        path: "pgs",
        element: <AdminPGs />,
      },
      {
        path: "users",
        element: <AdminUsers />,
      },
      {
        path: "complaints",
        element: <AdminComplaints />,
      },
    ],
  },
]);
