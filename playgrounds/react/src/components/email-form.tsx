import { useIntent } from '@sonimate/react';
import { type FormEvent, useState } from 'react';
import { usePlayground } from '../config/config-context.tsx';

export function EmailForm() {
  const [invalid, setInvalid] = useState(false);
  const { intentOptions } = usePlayground();
  const field = useIntent<HTMLInputElement>('error', intentOptions);
  const badge = useIntent<HTMLSpanElement>('success', intentOptions);
  const [saved, setSaved] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    const valid = typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email);
    setSaved(valid);
    if (valid) {
      setInvalid(false);
      void badge.play();
    } else if (invalid) void field.play();
    else setInvalid(true);
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <input
        ref={field}
        name="email"
        type="email"
        placeholder="you@example.com"
        aria-label="Email"
        aria-invalid={invalid}
        data-testid="email"
      />
      <button type="submit" className="button" data-testid="email-submit">
        Subscribe
      </button>
      <span ref={badge} className="badge" data-testid="email-saved" hidden={!saved}>
        Subscribed
      </span>
    </form>
  );
}
