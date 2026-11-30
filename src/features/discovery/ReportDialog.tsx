import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { createReportSchema, REPORT_REASONS, type CreateReportInput } from '@/shared';
import { discoveryApi } from './discoveryApi';

export function ReportDialog({ userId, name, open, onClose }: { userId: string; name: string; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const report = useMutation({ mutationFn: discoveryApi.report });
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<CreateReportInput>({
    resolver: zodResolver(createReportSchema),
    defaultValues: { reportedUserId: userId, reason: '' as CreateReportInput['reason'], details: '' },
  });

  const close = () => {
    onClose();
    if (done) {
      setDone(false);
      reset();
    }
    setFormError(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await report.mutateAsync({ ...values, reportedUserId: userId });
      setDone(true);
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  const reasonOptions = useEnumOptions('ReportReason', REPORT_REASONS);

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t('report.title', { name })}
      description={done ? undefined : t('report.description')}
      footer={
        done ? (
          <Button onClick={close}>{t('common.close')}</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={close} disabled={report.isPending}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="report-form" loading={report.isPending} className="bg-red-700 hover:bg-red-800">
              {t('report.submit')}
            </Button>
          </>
        )
      }
    >
      {done ? (
        <Alert tone="success">{t('report.thanks')}</Alert>
      ) : (
        <form id="report-form" onSubmit={onSubmit} noValidate className="space-y-4">
          {formError && <Alert tone="error">{formError}</Alert>}
          <Select
            label={t('report.reason')}
            placeholder={t('common.select')}
            options={reasonOptions}
            error={errors.reason?.message}
            data-autofocus
            {...register('reason')}
          />
          <Textarea label={t('report.details')} hint={t('report.detailsHint')} maxLength={1000} error={errors.details?.message} {...register('details')} />
        </form>
      )}
    </Dialog>
  );
}
