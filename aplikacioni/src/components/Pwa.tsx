export default function Pwa() {
  return (
    <>
      <aside className="pwa-notice">
        <a href="/offline.html">Lista për lexim pa internet</a>
        <p>Kopja e ruajtur mund të jetë e vjetër.</p>
      </aside>
      <script defer src="/pwa-register.js" />
    </>
  );
}
