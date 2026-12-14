import { SOURCE_BY_ID } from '@/data/sources';
import { SourceCitation } from './SourceCitation';

/** Numbered reference list for static pages; pair with <Ref n=… /> markers in the text. */
export function PageReferences({ ids }: { ids: string[] }) {
  return (
    <ol className="space-y-2 text-sm">
      {ids.map((id, i) => (
        <li key={id} id={`ref-${id}`} className="grid grid-cols-[2.2rem_1fr] gap-1">
          <span className="font-mono text-faint">[{i + 1}]</span>
          <SourceCitation source={SOURCE_BY_ID[id]} />
        </li>
      ))}
    </ol>
  );
}

export function Ref({ ids, id }: { ids: string[]; id: string }) {
  const n = ids.indexOf(id) + 1;
  return (
    <sup className="cite">
      <a href={`#ref-${id}`} aria-label={`Reference ${n}: ${SOURCE_BY_ID[id]?.title ?? id}`}>
        [{n}]
      </a>
    </sup>
  );
}
