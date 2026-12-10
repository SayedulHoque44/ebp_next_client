import NotFoundPage from "@/components/handler/NotFoundPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found!",
  description: "Sorry, page not found!",
};

const NotFound404 = () => {
  return <NotFoundPage />;
};

export default NotFound404;
