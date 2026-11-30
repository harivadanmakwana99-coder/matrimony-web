import type { FormEventHandler, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface StepFormProps {
  title: string;
  description?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onBack?: () => void;
  saving: boolean;
  error?: string | null;
  submitLabel?: string;
  children: ReactNode;
}

/** Card + form + Back / "Save & continue" footer shared by the wizard steps. */
export function StepForm({ title, description, onSubmit, onBack, saving, error, submitLabel, children }: StepFormProps) {
  const { t } = useTranslation();
  return (
    <Card className="p-5 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-brand-900">{title}</h2>
      {description && <p className="mt-1 text-muted">{description}</p>}
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        {children}
        <div className="flex flex-col-reverse gap-3 border-t border-brand-100 pt-5 sm:flex-row sm:justify-between">
          {onBack ? (
            <Button variant="secondary" onClick={onBack} disabled={saving}>
              ← {t('common.back')}
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" loading={saving}>
            {submitLabel ?? t('wizard.saveContinue')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 text-base font-bold text-brand-800">{children}</h3>;
}
