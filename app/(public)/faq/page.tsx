import { FAQHero } from '@/components/faq/FAQHero';
import { FAQInteractiveSection } from '@/components/faq/FAQInteractiveSection';
import { FAQPreparationChecklist } from '@/components/faq/FAQPreparationChecklist';
import { FAQReferenceCallout } from '@/components/faq/FAQReferenceCallout';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { pageMetadata } from '@/lib/seo';
import { getContent, publicDatabase } from '@/utils/supabase/public-content';

export const metadata = pageMetadata('/faq');

export default async function FAQPage() {
  const [result, content] = await Promise.all([
    publicDatabase()?.from('faqs').select('id,question,answer,category').eq('is_active', true).order('display_order').order('id'),
    getContent(),
  ]);
  const editorial = mergeContent(contentDefaults.editorial, content.get('editorial'));
  return (
    <>
      <Breadcrumbs path="/faq" />
      <FAQHero title={editorial.faqTitle} introduction={editorial.faqIntroduction} />
      <FAQInteractiveSection dbFaqs={result?.data ?? undefined} />
      <FAQPreparationChecklist checklistItems={editorial.faqPreparation} />
      <FAQReferenceCallout />
    </>
  );
}
