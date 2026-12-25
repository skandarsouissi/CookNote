import { EmptyState } from './EmptyState';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorState({
  title = 'Chargement impossible',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <EmptyState
      title={title}
      message={message}
      actionLabel="Réessayer"
      onActionPress={onRetry}
    />
  );
}
