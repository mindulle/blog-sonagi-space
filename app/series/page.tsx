import { getAllSeries } from '@/lib/series';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';
import { SeriesShelf } from '@/components/blog/SeriesShelf';

export const metadata = {
  title: '특집호 책장 • Special Issues',
  description:
    '하나의 주제로 깊고 길게 이어지는 민들레 발행지의 특집호(Special Issues) 단행본 책장입니다.',
};

export default function SeriesIndexPage() {
  const seriesList = getAllSeries();

  return (
    <div className="py-8 sm:py-12">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="SPECIAL ISSUES • BOOKSHELF"
            metaRight={`${seriesList.length} FLAGSHIP ISSUES`}
            title="특집호 책장 (Special Issues)"
            description="분량에 비례하는 책등, 모노라인 도판 표지, 그리고 편별 완독 진도를 기록하는 민들레 발행지의 연재 단행본 서가입니다."
            action={
              <div className="flex justify-end">
                <GrowthGlyph stage="pappus" size={40} />
              </div>
            }
            className="mb-8 sm:mb-12"
          />

          <SeriesShelf seriesList={seriesList} />

          <div className="mt-10">
            <EditorialEndRule />
          </div>
        </div>
      </Container>
    </div>
  );
}
