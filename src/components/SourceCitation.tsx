import type { Source } from '@/lib/types';
import { formatDate } from '@/lib/format';

export const SOURCE_TYPE_LABEL: Record<Source['type'], string> = {
  primary: 'Primary source',
  official: 'Official publication',
  legal: 'Legal record',
  academic: 'Scholarship',
  reference: 'Reference work',
  journalism: 'Journalism',
  creator: 'Mapmaker’s material',
  claimant: 'Claimant literature (cited as evidence of the claim only)',
  editorial: 'Project document',
};

/** One formatted bibliography entry. Claimant works are flagged so they are never mistaken for evidence. */
export function SourceCitation({ source, showType = true }: { source: Source; showType?: boolean }) {
  return (
    <span>
      <span>{source.author}</span>. <cite className="italic">{source.title}</cite>
      {source.publisher ? <>. {source.publisher}</> : null}, {source.date && source.date !== 'n.d.' ? `${source.date}.` : 'n.d.'}
      {source.url ? (
        <>
          {' '}
          <a href={source.url} className="print-url break-all underline" rel="noopener noreferrer external" target="_blank">
            {source.url.replace(/^https?:\/\//, '')}
          </a>
          <span className="sr-only"> (opens in a new tab)</span>.
        </>
      ) : null}{' '}
      <span className="text-[0.85em] opacity-80">
        {source.accessed ? `Accessed ${formatDate(source.accessed)}.` : 'Link not yet checked by an editor.'}
        {showType ? ` ${SOURCE_TYPE_LABEL[source.type]}.` : ''}
      </span>
      {source.notes ? <span className="block text-[0.85em] opacity-80">{source.notes}</span> : null}
    </span>
  );
}
