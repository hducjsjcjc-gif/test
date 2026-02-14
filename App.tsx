import { useState, useEffect, useRef, useCallback } from 'react';

// Slide data
const slides = [
  {
    emoji: '✨',
    title: 'Как мы познакомились',
    text: 'Мы встретились у Маруси, вы с ней сидели у нее, а мы пришли залиться. И в тот миг, когда я тебя увидел, сердце ёкнуло, я сразу понял, что я люблю тебя. Ты была словно ангел, завороживший меня. Я не мог отвести взгляд и всё думал только о тебе.',
  },
  {
    emoji: '🌸',
    title: 'Помнишь наш первый поход в кино?',
    text: 'Помнишь, как мы с тобой переписывались, и ты сказала: "Блин, с кем можно пойти на лёд?" Я предложил пойти вместе. Когда мы зашли в зал и сели на места, мы были, как совсем незнакомые люди. А потом, уже через какое-то время, лежали друг на друге, и у нас потом так болели спины, потому что мы боялись пошевелиться. В тот день я был самым счастливым человеком на свете',
  },
  {
    emoji: '💫',
    title: 'Момент моего признания',
    text: 'Ты помнишь тот момент, когда я тебе признался в своих чувствах? Мы сидели тогда на лестнице, потому что замерзли, смотрели Тикток, и в какой-то момент стали обниматься. Погас свет, мы сидим в тишине, проходит время, и я говорю тебе на ухо «Давай встречаться». Я тогда шёл домой вприпрыжку и был так рад, что ты ответила «Давай».',
  },
  {
    emoji: '💎',
    title: 'Почему я ценю тебя',
    text: 'Я ценю в тебе всё! Твою поддержку и помощь в трудные моменты, искренний интерес к моим увлечениям и попытки понять, что я хочу донести. Я восхищаюсь твоей уверенностью и тем, как ты идёшь к своим целям. Ценю, как искренне ты говоришь о любви, и твоё волнение о моём состоянии. Я ценю в тебе каждую черту, просто места не хватит, чтобы всё перечислить',
  },
  {
    emoji: '👑',
    title: 'Почему ты особенная',
    text: 'Ты - особенная. Но не потому, что ты просто «не такая, как все». Нет. В тебе живёт какая-то своя, тихая и настоящая, уникальность. Она не кричит о себе, а светится в мелочах. Ты запоминаешь, что я люблю. Рядом с тобой у меня чувство спокойствия и безопастности. Твоя уверенность во мне и вера в меня - это самые сильные слова поддержки, после которых я начинаю верить, что всего достигну. С тобой можно быть самим собой, быть ребенком и обсуждать темы которые меня волнуют. Ты - моя принцесса!',
  },
];

// Heart particle burst on like
function createLikeParticles(x: number, y: number) {
  const hearts = ['❤️', '💕', '💗', '💖', '✨', '💘'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'like-particle';
    el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    const angle = (Math.PI * 2 * i) / 12;
    const dist = 60 + Math.random() * 80;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--ty', `${Math.sin(angle) * dist - 40}px`);
    el.style.setProperty('--tr', `${Math.random() * 360}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }
}

// Simple beep sound for like
function playLikeSound() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.3);
    });
  } catch {
    // Audio not supported
  }
}

// Falling hearts canvas
function FallingHeartsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    interface Heart {
      x: number;
      y: number;
      size: number;
      speed: number;
      opacity: number;
      swing: number;
      swingSpeed: number;
      phase: number;
    }

    const hearts: Heart[] = [];
    const maxHearts = 25;

    function spawnHeart(): Heart {
      return {
        x: Math.random() * window.innerWidth,
        y: -20,
        size: 8 + Math.random() * 12,
        speed: 0.4 + Math.random() * 0.8,
        opacity: 0.15 + Math.random() * 0.25,
        swing: 20 + Math.random() * 30,
        swingSpeed: 0.005 + Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
      };
    }

    for (let i = 0; i < maxHearts; i++) {
      const h = spawnHeart();
      h.y = Math.random() * window.innerHeight;
      hearts.push(h);
    }

    function drawHeart(cx: number, cy: number, size: number) {
      if (!ctx) return;
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(cx, cy + size * 0.35);
      // Left curve
      ctx.bezierCurveTo(cx, cy, cx - size / 2, cy, cx - size / 2, cy + topCurveHeight);
      ctx.bezierCurveTo(cx - size / 2, cy + (size + topCurveHeight) / 2, cx, cy + size * 0.8, cx, cy + size);
      // Right curve
      ctx.bezierCurveTo(cx, cy + size * 0.8, cx + size / 2, cy + (size + topCurveHeight) / 2, cx + size / 2, cy + topCurveHeight);
      ctx.bezierCurveTo(cx + size / 2, cy, cx, cy, cx, cy + size * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    let time = 0;
    function animate() {
      if (!ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      time++;

      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y += h.speed;
        h.x += Math.sin(time * h.swingSpeed + h.phase) * 0.5;

        ctx.globalAlpha = h.opacity;
        ctx.fillStyle = `hsl(${345 + Math.random() * 15}, 80%, ${65 + Math.random() * 15}%)`;
        drawHeart(h.x, h.y, h.size);

        if (h.y > window.innerHeight + 30) {
          hearts[i] = spawnHeart();
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} id="hearts-canvas" />;
}

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introFading, setIntroFading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(-1);
  const [likedSlides, setLikedSlides] = useState<Set<number>>(new Set());
  const [showFinal, setShowFinal] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [showCelebration, setCelebration] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleStart = useCallback(() => {
    setIntroFading(true);
    setTimeout(() => setShowIntro(false), 1000);
  }, []);

  const handleContinue = useCallback(() => {
    if (isTransitioning) return;
    if (currentSlide < slides.length - 1) {
      setIsTransitioning(true);
      setPrevSlide(currentSlide);
      setCurrentSlide(currentSlide + 1);
      setTimeout(() => {
        setIsTransitioning(false);
        setPrevSlide(-1);
      }, 700);
    } else {
      // Show final screen
      setIsTransitioning(true);
      setPrevSlide(currentSlide);
      setShowFinal(true);
      setTimeout(() => {
        setIsTransitioning(false);
        setPrevSlide(-1);
      }, 700);
    }
  }, [currentSlide, isTransitioning]);

  const handleLike = useCallback((e: React.MouseEvent) => {
    if (likedSlides.has(currentSlide)) return;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    createLikeParticles(cx, cy);
    playLikeSound();
    setLikedSlides(prev => new Set(prev).add(currentSlide));
  }, [currentSlide, likedSlides]);

  const handleNo = useCallback(() => {
    if (noCount < 5) {
      setNoCount(n => n + 1);
    }
  }, [noCount]);

  const handleYes = useCallback(() => {
    setCelebration(true);
  }, []);

  // Calculate button sizes for final screen
  const yesScale = 1 + noCount * 0.12;
  const noScale = Math.max(0, 1 - noCount * 0.18);
  const noVisible = noCount < 5;

  return (
    <>
      <FallingHeartsCanvas />

      {/* Intro Screen */}
      {showIntro && (
        <div className={`intro-overlay ${introFading ? 'fade-out' : ''}`}>
          <div className="intro-heart-icon">💕</div>
          <div className="intro-title">Наше путешествие</div>
          <div className="intro-subtitle">по воспоминаниям</div>
          <button className="intro-btn" onClick={handleStart}>
            Начать ✨
          </button>
        </div>
      )}

      {/* Main App */}
      {!showIntro && (
        <div className="app-container">
          {/* Progress Tracker */}
          <div className="progress-tracker">
            {slides.map((_, i) => (
              <div
                key={i}
                className={`progress-dot ${
                  i === currentSlide && !showFinal ? 'active' : ''
                } ${i < currentSlide || showFinal ? 'completed' : ''} ${
                  likedSlides.has(i) ? 'liked' : ''
                }`}
              />
            ))}
            <div
              className={`progress-dot ${showFinal ? 'active' : ''}`}
            />
          </div>

          {/* Slides */}
          <div className="slides-viewport">
            {slides.map((slide, i) => (
              <div
                key={i}
                className={`slide ${
                  i === currentSlide && !showFinal ? 'active' : ''
                } ${i === prevSlide ? 'exit-left' : ''}`}
              >
                <div className="glass-card">
                  <span className="slide-emoji">{slide.emoji}</span>
                  <h2 className="slide-title">{slide.title}</h2>
                  <p className="slide-text">{slide.text}</p>
                  <button className="btn-continue" onClick={handleContinue}>
                    Продолжить →
                  </button>
                  <button
                    className={`btn-like ${likedSlides.has(i) ? 'liked' : ''}`}
                    onClick={handleLike}
                  >
                    {likedSlides.has(i)
                      ? 'Воспоминание в сердце 💖'
                      : 'Мне нравится это воспоминание ❤️'}
                  </button>
                </div>
              </div>
            ))}

            {/* Final Question Screen */}
            <div className={`final-screen ${showFinal ? 'active' : ''}`}>
              <div className="glass-card">
                <span className="slide-emoji">💌</span>
                <h2 className="final-question">Ты будешь моей Валентинкой?</h2>
                <p className="final-sub">Я уже знаю ответ… но хочу услышать 💕</p>
                <div className="final-buttons">
                  <button
                    className="btn-yes"
                    style={{
                      transform: `scale(${yesScale})`,
                      padding: `${16 + noCount * 2}px ${36 + noCount * 6}px`,
                    }}
                    onClick={handleYes}
                  >
                    Да 💖
                  </button>
                  {noVisible && (
                    <button
                      className="btn-no"
                      style={{
                        transform: `scale(${noScale})`,
                        opacity: noScale,
                      }}
                      onClick={handleNo}
                    >
                      Нет
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Celebration overlay */}
      <div className={`heart-celebration ${showCelebration ? 'active' : ''}`}>
        <CelebrationHeart />
        <div className="celebration-text">
          Я с тобой самый счастливый человек! 💕
          <br />
          <span style={{ fontSize: 16, opacity: 0.7 }}>С Днём Святого Валентина ❤️</span>
        </div>
      </div>
    </>
  );
}

function CelebrationHeart() {
  return (
    <div className="heart-group" style={{ width: 200, height: 200, position: 'relative' }}>
      <svg viewBox="0 0 200 200" width="200" height="200">
        <defs>
          <linearGradient id="heartGrad1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F50A45" />
            <stop offset="100%" stopColor="#d5093c" />
          </linearGradient>
          <linearGradient id="heartGrad2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff1a55" />
            <stop offset="100%" stopColor="#e8103f" />
          </linearGradient>
          <filter id="heartGlow">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M100 180 C60 140, 10 110, 10 70 C10 40, 35 20, 60 20 C75 20, 90 30, 100 45 C110 30, 125 20, 140 20 C165 20, 190 40, 190 70 C190 110, 140 140, 100 180Z"
          fill="url(#heartGrad1)"
          filter="url(#heartGlow)"
        />
        <path
          d="M100 170 C65 135, 25 108, 25 73 C25 48, 45 32, 65 32 C78 32, 90 40, 100 52 C110 40, 122 32, 135 32 C155 32, 175 48, 175 73 C175 108, 135 135, 100 170Z"
          fill="url(#heartGrad2)"
          opacity="0.7"
        />
        {/* Shine highlight */}
        <ellipse cx="68" cy="58" rx="18" ry="12" fill="rgba(255,255,255,0.25)" transform="rotate(-30 68 58)" />
      </svg>
    </div>
  );
}
