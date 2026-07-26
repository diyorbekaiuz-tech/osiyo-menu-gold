import { useEffect, useState } from "react";

export function SplashScreen() {
  const [hidden, setHidden] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1600);
    const t2 = setTimeout(() => setHidden(true), 2300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className={`splash-root ${leaving ? "splash-leaving" : ""}`}
    >
      <div className="splash-glow" />
      <div className="splash-inner">
        <div className="splash-ring">
          <div className="splash-ring-spin" />
          <div className="splash-logo-container">
            <img
              src="/logo.png"
              alt=""
              className="splash-logo-img"
              width={160}
              height={160}
            />
          </div>
        </div>
        <div className="splash-brand gold-text">OSIYO</div>
        <div className="splash-slogan">shakar shirin muzqaymoqlari</div>
        <div className="splash-bar">
          <span />
        </div>
      </div>
    </div>
  );
}
