import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader, Section } from '@/components/PageHeader';
import { PageReferences, Ref } from '@/components/PageCitations';
import { ABOUT_SOURCES } from '@/data/page-citations';
import { SOURCE_BY_ID } from '@/data/sources';

export const metadata: Metadata = { title: 'About', description: 'Attribution, copyright and the independence of the World Hierarchy Atlas.' };

export default function AboutPage() {
  const R = (id: string) => <Ref ids={ABOUT_SOURCES} id={id} />;
  return (
    <>
      <PageHeader eyebrow="About" title="About this atlas">
        An independent, unaffiliated research companion to a single work of conspiracy cartography.
      </PageHeader>
      <Section id="source" title="The source map">
        <div className="prose-atlas space-y-3 text-muted">
          <p>
            The <em>World Hierarchy</em> pyramid (2023) is a work by Dylan Louis Monroe, published as part of the Deep State Mapping Project.
            {R('dlm-dsmp')} It is accompanied by an explanatory letter whose file name gives the date 15 March 2023.{R('dlm-letter-2023')} According to the project brief, the poster arranges labels for
            organisations, institutions, dynasties, and religious and mythological concepts into a five-tier pyramid, from “Bronze: General Population” at the
            base to “Aether: Angelic Realm” at the apex.{R('wha-brief')}
          </p>
          <p>
            <strong className="text-text">Copyright.</strong> The source artwork is © 2023 Dylan Louis Monroe. This atlas does not reproduce, trace or
            adapt the poster or its artwork. Every diagram on this site, including the stepped pyramid, the connections graph and the exported overview, is
            original. Labels and short tier titles are quoted only as needed to identify and discuss them. To see the original work, visit the
            creator’s{' '}
            <a href={SOURCE_BY_ID['dlm-dsmp'].url} className="underline" rel="noopener noreferrer external" target="_blank">
              project page
            </a>
            .
          </p>
          <p>
            <strong className="text-text">Independence.</strong> The atlas is not affiliated with, endorsed by or produced in cooperation with the
            mapmaker. Its purpose is to document and investigate the map, not to promote it or its claims.
          </p>
        </div>
      </Section>
      <Section id="edition" title="This edition">
        <div className="prose-atlas space-y-3 text-muted">
          <p>
            The supplied research files (the poster label list, a research guide and an overview diagram) were not available when this edition was built, and
            the creator’s pages could not be reached from the build network. This edition therefore seeds the atlas with documented records for every
            category band and with the uncertain labels named in the brief, and labels each one’s link to the poster honestly. See the{' '}
            <Link href="/methodology/#presence" className="underline">
              methodology
            </Link>{' '}
            and the{' '}
            <Link href="/review/" className="underline">
              coverage dashboard
            </Link>
            .
          </p>
          <p>
            <strong className="text-text">Privacy.</strong> The site has no accounts, analytics or tracking. Your browser’s local storage holds only display
            preferences (such as the pyramid view or graph toggles) and any corrections you choose to draft, which stay on your device until you send or export
            them.
          </p>
        </div>
      </Section>
      <Section id="references" title="References">
        <PageReferences ids={ABOUT_SOURCES} />
      </Section>
    </>
  );
}
