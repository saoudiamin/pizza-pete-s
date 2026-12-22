import HeroSection from "../../components/home/HeroSection/HeroSection";
import MarqueeSection from "../../components/home/MarqueeSection/MarqueeSection";
import SignaturePizzas from "../../components/home/SignaturePizzas/SignaturePizzas";
import HowItWorks from "../../components/home/HowItWorks/HowItWorks";
import styles from "./Home.module.css";

export default function Home({ t, onGoToComposer, onGoToMenu }) {
  return (
    <div className={styles.home}>
      <HeroSection
        t={t}
        onGoToComposer={onGoToComposer}
        onGoToMenu={onGoToMenu}
      />

      <MarqueeSection t={t} />
      <SignaturePizzas t={t} />
      <HowItWorks t={t} />
    </div>
  );
}
