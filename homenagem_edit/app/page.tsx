"use client";

import {
  CSSProperties,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

const couple = {
  herName: "Carol",
  yourName: "Mauro",
  since: "2026-02-17T00:00:00-04:00",
  sinceLabel: "17 de fevereiro de 2026",
  headline: "Feliz Dia dos Namorados, Carol",
  subtitle:
    "Hoje eu queria te entregar uma coisa que ficasse guardada: um pedacinho nosso, feito com carinho, memória e tudo que eu ainda quero viver ao seu lado.",
  finalMessage:
    "Obrigado por ser meu lugar preferido, minha risada mais fácil e a pessoa que deixa os dias comuns com cara de história bonita.",
};

const photos = [
  {
    src: "/photos/nos-06.jpg",
    label: "Sol em nós dois",
    caption: "Um daqueles dias que parecem simples, mas ficam guardados para sempre.",
    position: "center 46%",
  },
  {
    src: "/photos/nos-01.jpg",
    label: "No caminho juntos",
    caption: "A melhor parte de qualquer lugar continua sendo ter você do meu lado.",
    position: "center 44%",
  },
  {
    src: "/photos/nos-02.gif",
    label: "Noite de encontro",
    caption: "Um pedacinho animado de uma noite que eu queria repetir mil vezes.",
    position: "center 45%",
  },
  {
    src: "/photos/nos-03.jpg",
    label: "Entre luzes e risadas",
    caption: "Quando a foto guarda exatamente a paz que eu sinto com você.",
    position: "center 46%",
  },
  {
    src: "/photos/nos-04.jpg",
    label: "Banco de praça",
    caption: "Nossos momentos pequenos sempre acabam virando os meus favoritos.",
    position: "center 42%",
  },
  {
    src: "/photos/nos-05.jpg",
    label: "Sorriso que fica",
    caption: "Tem foto que parece abraço, e essa é uma delas.",
    position: "center 42%",
  },
  {
    src: "/photos/nos-07.jpg",
    label: "Do nosso jeito",
    caption: "A gente combina até quando o plano é só ficar perto e rir de qualquer coisa.",
    position: "center 44%",
  },
  {
    src: "/photos/nos-08.jpg",
    label: "Perto do rio",
    caption: "Um registro bonito de um dia que também virou parte da nossa história.",
    position: "center center",
  },
  {
    src: "/photos/nos-09.jpg",
    label: "Um beijo guardado",
    caption: "Porque carinho também é memória, e eu quero guardar todas com você.",
    position: "center 46%",
  },
];

const timeline = [
  ["Primeiro brilho", "Quando percebi que com você tudo ficava mais leve."],
  ["Nossa rotina", "As mensagens, os planos, os detalhes pequenos que viraram casa."],
  ["Hoje", "Uma homenagem para lembrar que eu escolheria você de novo."],
  ["Amanhã", "Mais encontros, mais abraços, mais histórias nossas."],
];

const reasons = [
  "porque você me faz rir até quando eu tento ficar sério",
  "porque seu jeito transforma qualquer lugar em abrigo",
  "porque você enxerga beleza nos detalhes",
  "porque estar com você parece sorte e escolha ao mesmo tempo",
  "porque eu amo a pessoa que eu sou quando estou ao seu lado",
];

const daysTogether = Math.max(
  1,
  Math.floor((Date.now() - new Date(couple.since).getTime()) / 86_400_000),
);

type SynthState = {
  context: AudioContext;
  master: GainNode;
  timer: number;
  chordIndex: number;
};

type Heart = {
  id: number;
  x: number;
  y: number;
  drift: number;
};

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [reasonIndex, setReasonIndex] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicMode, setMusicMode] = useState("toque para tocar");
  const [hearts, setHearts] = useState<Heart[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SynthState | null>(null);
  const heartIdRef = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePhoto((current) => (current + 1) % photos.length);
    }, 4600);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (!synthRef.current) return;
      window.clearInterval(synthRef.current.timer);
      void synthRef.current.context.close();
    };
  }, []);

  function burst(event?: PointerEvent<HTMLElement>) {
    const rect = event?.currentTarget.getBoundingClientRect();
    const x = event && rect ? event.clientX - rect.left : window.innerWidth / 2;
    const y = event && rect ? event.clientY - rect.top : window.innerHeight / 2;
    const nextHearts = Array.from({ length: 10 }, () => ({
      id: (heartIdRef.current += 1),
      x,
      y,
      drift: (Math.random() - 0.5) * 120,
    }));

    setHearts((current) => [...current, ...nextHearts]);
    window.setTimeout(() => {
      setHearts((current) =>
        current.filter((heart) => !nextHearts.some((next) => next.id === heart.id)),
      );
    }, 1300);
  }

  function playSynth() {
    const audioWindow = window as Window &
      typeof globalThis & { webkitAudioContext?: typeof AudioContext };
    const AudioContextCtor =
      audioWindow.AudioContext ?? audioWindow.webkitAudioContext;

    if (!AudioContextCtor) {
      setMusicMode("música indisponível neste navegador");
      return;
    }

    if (synthRef.current) {
      void synthRef.current.context.resume();
      setMusicOn(true);
      setMusicMode("instrumental tocando");
      return;
    }

    const context = new AudioContextCtor();
    const master = context.createGain();
    master.gain.value = 0.12;
    master.connect(context.destination);

    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [246.94, 293.66, 369.99],
      [196.0, 246.94, 329.63],
    ];

    const playChord = () => {
      if (!synthRef.current) return;
      const chord = chords[synthRef.current.chordIndex % chords.length];
      synthRef.current.chordIndex += 1;
      const now = context.currentTime;

      chord.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = index === 0 ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.048, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);
        oscillator.connect(gain).connect(master);
        oscillator.start(now);
        oscillator.stop(now + 2.9);
      });
    };

    const timer = window.setInterval(playChord, 1800);
    synthRef.current = { context, master, timer, chordIndex: 0 };
    playChord();
    setMusicOn(true);
    setMusicMode("instrumental tocando");
  }

  async function startMusic() {
    const audio = audioRef.current;

    if (audio) {
      try {
        audio.volume = 0.62;
        await audio.play();
        setMusicOn(true);
        setMusicMode("nossa música tocando");
        return;
      } catch {
        playSynth();
        return;
      }
    }

    playSynth();
  }

  function stopMusic() {
    audioRef.current?.pause();
    if (synthRef.current) {
      void synthRef.current.context.suspend();
    }
    setMusicOn(false);
    setMusicMode("pausado");
  }

  async function openExperience(event?: PointerEvent<HTMLElement>) {
    setOpened(true);
    burst(event);
    await startMusic();
  }

  async function toggleMusic() {
    if (!musicOn) {
      await startMusic();
      return;
    }
    stopMusic();
  }

  function nextReason() {
    setReasonIndex((current) => (current + 1) % reasons.length);
    burst();
  }

  return (
    <main className="love-page" onPointerDown={burst}>
      <audio
        ref={audioRef}
        preload="auto"
        loop
        src="/music/nossa-musica.mp3"
        onError={() => {
          if (musicOn) playSynth();
        }}
      />

      <div className="heart-layer" aria-hidden="true">
        {hearts.map((heart) => (
          <span
            key={heart.id}
            className="floating-heart"
            style={
              {
                left: heart.x,
                top: heart.y,
                "--drift": `${heart.drift}px`,
            } as CSSProperties
            }
          >
            ♥
          </span>
        ))}
      </div>

      {!opened && (
        <button
          className="opening-screen"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            void openExperience();
          }}
        >
          <span className="opening-kicker">17.02</span>
          <span className="opening-title">Para o Meu Amor, {couple.herName}</span>
          <span className="opening-copy">toque para abrir</span>
        </button>
      )}

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Dia dos Namorados</p>
          <h1>{couple.headline}</h1>
          <p>{couple.subtitle}</p>
          <div className="hero-actions" aria-label="ações principais">
            <button onClick={() => setLetterOpen(true)}>Abrir carta</button>
            <button className="secondary-action" onClick={toggleMusic}>
              {musicOn ? "Pausar música" : "Tocar música"}
            </button>
          </div>
          <p className="music-status">{musicMode}</p>
        </div>

        <div className="photo-stage" aria-label="galeria principal">
          {photos.slice(0, 3).map((photo, index) => (
            <figure
              key={photo.src}
              className={`hero-photo hero-photo-${index + 1}`}
              style={{
                backgroundImage: `url(${photo.src})`,
                backgroundPosition: photo.position,
              }}
            >
              <figcaption>{photo.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="memory-strip">
        <article>
          <span>{daysTogether}</span>
          <p>dias desde {couple.sinceLabel}</p>
        </article>
        <article>
          <span>{photos.length}</span>
          <p>capítulos escolhidos para lembrar</p>
        </article>
        <article>
          <span>∞</span>
          <p>motivos para escolher você</p>
        </article>
      </section>

      <section id="gallery" className="gallery-section" aria-label="nossas fotos">
        <div className="section-heading">
          <p className="eyebrow">Nossas Lembranças</p>
          <h2>Nossos Momentos</h2>
        </div>

        <div className="gallery-view">
          <button
            className="round-control"
            aria-label="foto anterior"
            onClick={() =>
              setActivePhoto((current) =>
                current === 0 ? photos.length - 1 : current - 1,
              )
            }
          >
            ‹
          </button>
          <figure
            className="featured-photo"
            style={{
              backgroundImage: `url(${photos[activePhoto].src})`,
              backgroundPosition: photos[activePhoto].position,
            }}
          >
            <figcaption>
              <strong>{photos[activePhoto].label}</strong>
              <span>{photos[activePhoto].caption}</span>
            </figcaption>
          </figure>
          <button
            className="round-control"
            aria-label="próxima foto"
            onClick={() =>
              setActivePhoto((current) => (current + 1) % photos.length)
            }
          >
            ›
          </button>
        </div>

        <div className="gallery-dots" aria-label="selecionar foto">
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              className={index === activePhoto ? "active" : ""}
              aria-label={photo.label}
              onClick={() => setActivePhoto(index)}
            />
          ))}
        </div>
      </section>

      <section className="timeline-section" aria-label="nossa linha do tempo">
        <div className="section-heading">
          <p className="eyebrow">Nossa História</p>
          <h2>Os Próximos Capítulos</h2>
        </div>
        <div className="timeline">
          {timeline.map(([title, body]) => (
            <article key={title}>
              <span />
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="interactive-section">
        <article className="reason-panel">
          <p className="eyebrow">Um motivo de cada vez</p>
          <h2>Eu Amo Você...</h2>
          <p>{reasons[reasonIndex]}</p>
          <button onClick={nextReason}>Mostrar outro motivo</button>
        </article>

        <article className="gift-panel">
          <p className="eyebrow">Vale Amor</p>
          <h2>{giftOpen ? "Seu pedido está aceito" : "Um Convite Escondido"}</h2>
          <p>
            {giftOpen
              ? "Vale um encontro escolhido por você, com direito a sobremesa, foto bonita e minha mão na sua o caminho inteiro."
              : "Tem um presente pequeno guardado aqui, esperando o seu toque."}
          </p>
          <button onClick={() => setGiftOpen((open) => !open)}>
            {giftOpen ? "Guardar vale" : "Revelar vale"}
          </button>
        </article>
      </section>

      <section className="final-section">
        <p>{couple.finalMessage}</p>
        <strong>Com amor, {couple.yourName}</strong>
      </section>

      {letterOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-title"
        >
          <article className="love-letter">
            <button aria-label="fechar carta" onClick={() => setLetterOpen(false)}>
              ×
            </button>
            <p className="eyebrow">Carta</p>
            <h2 id="letter-title">Para Carol</h2>
            <p>
              Carol, se eu pudesse embrulhar tudo que sinto, ainda faltaria papel. Você
              chegou e foi deixando os dias mais bonitos, as conversas mais
              leves e os planos mais nossos.
            </p>
            <p>
              Eu amo o seu jeito, amo nossas risadas, amo até os silêncios bons
              que existem quando a gente está junto. Feliz Dia dos Namorados,
              meu amor. Que essa página seja só o começo de muitas lembranças
              guardadas com carinho.
            </p>
          </article>
        </div>
      )}
    </main>
  );
}
