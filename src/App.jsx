import Navbar from "./components/Navbar";
import Showcase from "./components/Showcase";
import About from "./components/About";
import Background from "./components/Background";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor";
import { useScrollAnimations } from "./hooks/useScrollAnimations";

function App() {
  useScrollAnimations();

  return (
    <>
      <Navbar />
      <main>
        <Showcase />
        <About />
        <Background />
        <Contact />
      </main>
      <Footer />
      <CustomCursor />
    </>
  );
}

export default App;
