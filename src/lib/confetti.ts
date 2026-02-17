import confetti from "canvas-confetti";

// Streak milestone confetti
export const triggerStreakConfetti = (streak: number) => {
  const colors = ["#b4f461", "#a78bfa", "#f97316"]; // primary, secondary, warning
  
  if (streak === 7) {
    // Week streak - moderate celebration
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors,
    });
  } else if (streak === 30) {
    // Month streak - big celebration
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  } else if (streak === 100) {
    // 100-day streak - epic celebration
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 100,
        origin: { x: 0 },
        colors,
        startVelocity: 50,
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 100,
        origin: { x: 1 },
        colors,
        startVelocity: 50,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }
};

// Perfect day confetti
export const triggerPerfectDayConfetti = () => {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#b4f461", "#a78bfa", "#f97316", "#22c55e"],
  });
};

// Achievement unlocked confetti
export const triggerAchievementConfetti = () => {
  const defaults = {
    spread: 360,
    ticks: 50,
    gravity: 0,
    decay: 0.94,
    startVelocity: 30,
    colors: ["#b4f461", "#a78bfa", "#f97316"],
  };

  const shoot = () => {
    confetti({
      ...defaults,
      particleCount: 40,
      scalar: 1.2,
      shapes: ["star"],
    });

    confetti({
      ...defaults,
      particleCount: 10,
      scalar: 0.75,
      shapes: ["circle"],
    });
  };

  setTimeout(shoot, 0);
  setTimeout(shoot, 100);
  setTimeout(shoot, 200);
};

// Level up confetti
export const triggerLevelUpConfetti = () => {
  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    colors: ["#b4f461", "#a78bfa"],
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, { spread: 26, startVelocity: 55 });
  fire(0.2, { spread: 60 });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  fire(0.1, { spread: 120, startVelocity: 45 });
};

// Subtle habit complete celebration
export const triggerHabitCompleteConfetti = () => {
  confetti({
    particleCount: 20,
    spread: 30,
    origin: { y: 0.8 },
    colors: ["#b4f461"],
    gravity: 1.5,
    scalar: 0.8,
  });
};
