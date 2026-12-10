/* eslint-disable @next/next/no-html-link-for-pages -- The OAuth endpoint must be opened as a full document request. */
import Dil from "@/components/Dil";

export default function Hyrja({ brenda }: { brenda: boolean }) {
  return brenda ? (
    <Dil />
  ) : (
    <a
      className="action action--secondary"
      href="/api/auth/signin?callbackUrl=%2Fpanel"
    >
      Hyr me GitHub
    </a>
  );
}
