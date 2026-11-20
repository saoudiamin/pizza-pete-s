import "./BackgroundVideo.css";

export default function BackgroundVideo() {
  return (
    <div className="background-container" aria-hidden="true">
      <video className="background-video" autoPlay muted loop playsInline preload="auto">
        <source src="/videos/pizza.mp4" type="video/mp4" />
      </video>
      <div className="background-overlay" />
    </div>
  );
}
