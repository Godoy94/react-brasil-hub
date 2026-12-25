import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";

interface LoadingProps {
  message?: string;
}

export function LoadingState({ message = "Carregando dados da BrasilAPI..." }: LoadingProps) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <Loader2 className="state-icon spin" size={28} aria-hidden="true" />
      <p className="state-title">{message}</p>
      <p className="state-subtitle">Consultando serviço público em tempo real.</p>
    </div>
  );
}

interface ErrorProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorProps) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertCircle className="state-icon" size={28} aria-hidden="true" />
      <p className="state-title">Não foi possível carregar os dados</p>
      <p className="state-subtitle">{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" />
        Tentar novamente
      </button>
    </div>
  );
}

interface EmptyProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyProps) {
  return (
    <div className="state-box">
      <Inbox className="state-icon" size={28} aria-hidden="true" />
      <p className="state-title">{title}</p>
      <p className="state-subtitle">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
