import { useEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import TopMenu from "@/components/TopMenu/TopMenu";
import NotFound from "@/pages/404";
import About from "@/pages/about/About";
import Archive from "@/pages/epochs/Archive";
import Home from "@/pages/home/Home";
import Mint from "@/pages/mint";
import HaikuProvider from "@/providers/Haiku.provider";
import WalletProvider from "@/providers/WalletProvider";
import styles from "@/styles/Global.module.scss";

function Site() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return (
    <div className={pathname === "/" ? styles.landing : styles.shell}>
      <TopMenu key={pathname} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/epochs/:id?" element={<Archive />} />
          <Route path="/specials" element={<Archive section="specials" />} />
          <Route path="/my" element={<Archive section="my" />} />
          <Route path="/mint" element={<Mint />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <ToastContainer theme="dark" newestOnTop />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <WalletProvider>
        <HaikuProvider>
          <Site />
        </HaikuProvider>
      </WalletProvider>
    </HashRouter>
  );
}
