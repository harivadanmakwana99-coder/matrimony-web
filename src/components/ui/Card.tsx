import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-100 sm:p-8', className)} {...rest} />;
}
