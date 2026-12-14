import { useEffect, useRef } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import {
  Navbar,
  Homepage,
  Cryptocurrencies,
  Exchanges,
  News,
  CryptoDetails,
} from "./components";
import NavTop from "./components/NavTop";


function App() {
  const { pathname } = useLocation();
  const scrollRef = useRef(null);

  // Pages scroll inside this container, not the window, so the router's
  // default behaviour doesn't reset it. Jump back to the top on every page change.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="hidden sm:block">
        <Navbar />
      </div>
      <div
        ref={scrollRef}
        className="sm:px-8 flex-1 h-full overflow-y-auto overscroll-none flex flex-col"
      >
     <div className="sm:hidden"> <NavTop /></div>
        {/* flex-1 lets the page content take up any spare height, so the footer
            stays at the bottom of the screen even while a page is short (e.g. loading). */}
        <div className="px-6 sm:px-0 flex-1"><Routes>
          <Route exact path="/" Component={Homepage} />
          <Route exact path="/cryptocurrencies" Component={Cryptocurrencies} />
          <Route exact path="/crypto/:coinid" Component={CryptoDetails} />
          <Route exact path="/exchanges" Component={Exchanges} />
          <Route exact path="/news" Component={News} />
        </Routes>
        </div>
        <div className="flex justify-between text-center py-4 mt-16 -mx-8 px-8 bg-black text-white">
          <div>CopyRights @2023&nbsp;<span className="text-cyan-600">CryptoMania</span>.&nbsp;
          All rights reserved
          </div>
          <div className="text-cyan-600">
            <Link to="/" className="underline">Home</Link>&nbsp;&nbsp;
            <Link to="/exchanges" className="underline">Exchanges</Link>&nbsp;&nbsp;
            <Link to="/news" className="underline">News</Link>
          </div>
        </div>
      </div>
     
    </div>
  );
}

export default App;
