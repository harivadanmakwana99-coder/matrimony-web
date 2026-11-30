import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/apiClient';
import { formatDate } from '@/lib/format';
import { qk } from '@/lib/queryKeys';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { CONTENT_SLUGS, DEFAULT_LANGUAGE, type ContentPageDto, type ContentSlug, type Language } from '@/shared';

const isSlug = (v: string | undefined): v is ContentSlug => !!v && (CONTENT_SLUGS as readonly string[]).includes(v);

/** Public CMS page. Rendered strictly as plain text — never as HTML. */
export function ContentPage() {
  const { slug } = useParams();
  if (!isSlug(slug)) return <NotFoundPage />;
  return <ContentPageView slug={slug} />;
}

function ContentPageView({ slug }: { slug: ContentSlug }) {
  const { t, i18n } = useTranslation();
  const { data, isPending, error, refetch, isRefetching } = useQuery({
    queryKey: qk.content(slug),
    queryFn: () => api<ContentPageDto>(`/content/${slug}`, { auth: false }),
    staleTime: 5 * 60_000,
  });
  const lang = (i18n.resolvedLanguage ?? DEFAULT_LANGUAGE) as Language;
  const pick = (r: Record<Language, string> | undefined) => (r ? r[lang] || r[DEFAULT_LANGUAGE] || r.en || '' : '');

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      {isPending ? (
        <div className="space-y-4" role="status" aria-label={t('common.loading')}>
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      ) : error || !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : (
        <>
          <h1 className="font-display text-4xl font-bold text-brand-900">{pick(data.title) || t(`footer.links.${slug}`)}</h1>
          {data.updatedAt && <p className="mt-2 text-sm text-muted">{t('content.updatedAt', { date: formatDate(data.updatedAt, lang) })}</p>}
          <div className="mt-8 whitespace-pre-line text-lg leading-relaxed text-ink">{pick(data.body) || t('content.empty')}</div>
        </>
      )}
    </article>
  );
}
