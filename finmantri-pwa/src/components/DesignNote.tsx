export type DesignNoteKind = 'pending' | 'confirm' | 'proposal';

type Props = {
  text: string;
  kind: DesignNoteKind;
};

const SHOW_DESIGN_NOTES_FROM_ENV = import.meta.env.VITE_SHOW_DESIGN_NOTES === 'true';

// Read once at app start and held in memory only (no localStorage or sessionStorage).
const SHOW_DESIGN_NOTES_FROM_QUERY =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('notes') === '1';

const SHOW_DESIGN_NOTES = SHOW_DESIGN_NOTES_FROM_ENV || SHOW_DESIGN_NOTES_FROM_QUERY;

/**
 * Internal design/review annotation.
 * Hidden by default (including dev); shown when VITE_SHOW_DESIGN_NOTES=true or ?notes=1 is in the URL at app start.
 */
export function DesignNote({ text, kind }: Props) {
  if (!SHOW_DESIGN_NOTES) return null;

  return (
    <span role="note" aria-label={text} className={`design-note design-note--${kind}`}>
      {text}
    </span>
  );
}
