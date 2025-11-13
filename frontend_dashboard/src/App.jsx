import { RouterProvider, createBrowserRouter, Outlet } from "react-router-dom";
import Home from './pages/Home';
import Control from './pages/control';

function Layout() {
  return (
    <>
      <Outlet />
    </>
  );
}

export default function App() {
  const route = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        { path: "/", element: <Home /> },
        {path : "/control", element: <Control/>}
      ]
    }
  ]);

  return <RouterProvider router={route} />;
}
