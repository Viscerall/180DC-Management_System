"use client";

import { useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";

type ActionState = { ok: true } | { ok: false; error: string };

interface FormActionsProps {
  action: (formData: FormData) => Promise<ActionState>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function useActionState({ action, onSuccess, children }: FormActionsProps) {
  const [state, setState] = useState<ActionState>({ ok: true });
  const [isPending, setIsPending] = useState(false);

  const formAction = async (_prev: ActionState, formData: FormData) => {
    setIsPending(true);
    try {
      const result = await action(formData);
      setState(result);
      if (result.ok) {
        onSuccess?.();
      }
      return result;
    } finally {
      setIsPending(false);
    }
  };

  return { state, isPending, formAction, error: state.ok ? null : (state as { error: string }).error };
}