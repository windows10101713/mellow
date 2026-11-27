import { useState } from "react";
import type { FormEvent } from "react";

type SpotifyEmbed = {
  id: string;
  type: "track" | "album" | "playlist" | "artist" | "show" | "episode";
  src: string;
};

const EMBED_TYPES = ["track", "album", "playlist", "artist", "show", "episode"] as const;

function isEmbedType(value: string | undefined): value is SpotifyEmbed["type"] {
  return value !== undefined && EMBED_TYPES.some((type) => type === value);
}

function parseSpotifyLink(value: string): SpotifyEmbed | undefined {
  const input = value.trim();
  const uriMatch = input.match(/^spotify:(track|album|playlist|artist|show|episode):([A-Za-z0-9]{1,64})$/);
  if (uriMatch) {
    const type = uriMatch[1];
    const id = uriMatch[2];
    if (!isEmbedType(type)) return undefined;
    return { id, type, src: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator` };
  }

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" || url.hostname !== "open.spotify.com") return undefined;

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0]?.startsWith("intl-")) parts.shift();
  if (parts[0] === "embed") parts.shift();
  const type = parts[0];
  const id = parts[1];
  if (!isEmbedType(type) || !id || !/^[A-Za-z0-9]{1,64}$/.test(id)) return undefined;
  return { id, type, src: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator` };
}

function App() {
  const [query, setQuery] = useState("");
  const [spotifyLink, setSpotifyLink] = useState("");
  const [spotifySearchUrl, setSpotifySearchUrl] = useState("");
  const [embed, setEmbed] = useState<SpotifyEmbed>();
  const [error, setError] = useState("");

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = query.trim();
    if (search) setSpotifySearchUrl(`https://open.spotify.com/search/${encodeURIComponent(search)}`);
  };

  const onEmbedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseSpotifyLink(spotifyLink);
    if (!parsed) {
      setError("open.spotify.com의 곡·앨범·플레이리스트 링크를 붙여 넣어 주세요.");
      return;
    }
    setEmbed(parsed);
    setError("");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="mellow 홈">
          <span className="brand-mark">m</span>
          <span>mellow</span>
        </a>
        <div className="side-label">YOUR SPACE</div>
        <button className="nav-item active" onClick={() => document.querySelector<HTMLInputElement>("#search")?.focus()}>
          <span className="nav-icon">⌕</span> Spotify 검색
        </button>
        <button className="nav-item" onClick={() => document.querySelector<HTMLInputElement>("#spotify-link")?.focus()}>
          <span className="nav-icon">♫</span> 링크로 재생
        </button>
        <div className="sidebar-note">
          <div className="note-icon">♫</div>
          <p>Spotify 공식 플레이어로<br />좋아하는 음악을 들어보세요.</p>
          <span>Spotify Embed</span>
        </div>
        <div className="sidebar-footer">로그인 여부에 따라 재생 범위가 달라요</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-pills"><span className="pill selected">음악</span><span className="pill">Spotify 플레이어</span></div>
          <div className="avatar" aria-label="Spotify">♫</div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR DAILY SOUNDTRACK</div>
            <h1>듣고 싶은 곡을<br /><span>Spotify에서 찾아보세요.</span></h1>
            <p>개발자 앱 등록 없이 Spotify 공식 플레이어를 사용합니다.</p>
            <form className="search-form" onSubmit={onSearch}>
              <span className="search-icon">⌕</span>
              <input id="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="곡이나 아티스트 검색" aria-label="곡이나 아티스트 검색" />
              <button type="submit">Spotify 검색</button>
            </form>
            {spotifySearchUrl && (
              <a className="spotify-search-link" href={spotifySearchUrl} target="_blank" rel="noreferrer">
                Spotify 검색 결과 열기 ↗
              </a>
            )}
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-disc"><div className="disc-center">m</div></div>
            <span className="float-note note-one">♪</span><span className="float-note note-two">♫</span>
            <span className="hero-spark spark-one">✳</span><span className="hero-spark spark-two">✦</span>
          </div>
        </section>

        <section className="music-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow section-kicker">OFFICIAL SPOTIFY PLAYER</div>
              <h2>Spotify 링크로 재생</h2>
            </div>
          </div>

          <div className="spotify-panel">
            <form className="spotify-link-form" onSubmit={onEmbedSubmit}>
              <label htmlFor="spotify-link">Spotify 곡·앨범·플레이리스트 링크</label>
              <div className="spotify-input-row">
                <input
                  id="spotify-link"
                  value={spotifyLink}
                  onChange={(event) => setSpotifyLink(event.target.value)}
                  placeholder="https://open.spotify.com/track/..."
                  aria-label="Spotify 공유 링크"
                />
                <button type="submit">플레이어 열기</button>
              </div>
              <p>Spotify에서 곡을 열고 <strong>공유 → 링크 복사</strong>를 선택한 뒤 여기에 붙여 넣으세요.</p>
            </form>

            {error && <div className="status-message" role="alert">{error}</div>}

            {embed ? (
              <iframe
                className="spotify-embed"
                title="Spotify 음악 플레이어"
                src={embed.src}
                width="100%"
                height={embed.type === "track" ? 152 : 352}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            ) : (
              <div className="spotify-empty">
                <span>♫</span>
                <strong>좋아하는 음악을 붙여 넣어 재생하세요</strong>
                <p>Spotify 링크는 API 키 없이 공식 임베드 플레이어로 표시됩니다.</p>
              </div>
            )}
          </div>

          <p className="spotify-disclaimer">
            Spotify에 로그인하지 않으면 곡 미리듣기만 제공될 수 있습니다. 전체 재생과 곡 이용 가능 여부는 Spotify 계정, 지역 및 Spotify 정책에 따라 달라집니다.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
