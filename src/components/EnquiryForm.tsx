import React, { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { usePrototype } from '../state/PrototypeContext';

interface EnquiryFormProps {
  propertyId?: string;
  /** Send the lead to this agent (used on an agent's own profile). */
  agentId?: string;
  propertyTitle: string;
  defaultType?: 'Enquiry' | 'Showing Request' | 'General Contact';
  allowTypeToggle?: boolean;
  compact?: boolean;
  onSuccess?: () => void;
  /** When provided (e.g. inside a dialog), the success view offers a Done button that calls this. */
  onDone?: () => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  requestedDate?: string;
  message?: string;
}

const TIME_WINDOWS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Midday (12:00 PM – 3:00 PM)',
  'Afternoon (3:00 PM – 6:00 PM)',
];

function isValidOptionalPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function EnquiryForm({
  propertyId,
  agentId,
  propertyTitle,
  defaultType = 'Enquiry',
  allowTypeToggle = true,
  compact = false,
  onSuccess,
  onDone,
}: EnquiryFormProps) {
  const { buyerAccount, isBuyerSignedIn, submitLeadOrEnquiry } = usePrototype();
  const baseId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // Local calendar date (toISOString() is UTC and can be a day off in the evening).
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const [requestType, setRequestType] = useState<'Enquiry' | 'Showing Request' | 'General Contact'>(defaultType);
  const [name, setName] = useState(isBuyerSignedIn ? buyerAccount.fullName : '');
  const [email, setEmail] = useState(isBuyerSignedIn ? buyerAccount.email : '');
  const [phone, setPhone] = useState(isBuyerSignedIn ? buyerAccount.phone : '');
  const [requestedDate, setRequestedDate] = useState('');
  const [requestedWindow, setRequestedWindow] = useState(TIME_WINDOWS[0]);
  const [message, setMessage] = useState(
    defaultType === 'Showing Request'
      ? `I would like to schedule a private viewing of ${propertyTitle}.`
      : ''
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  // The form is replaced by the confirmation: move focus there so keyboard and
  // screen-reader users are not dropped to <body> (WCAG 2.4.3).
  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  useEffect(() => {
    if (isBuyerSignedIn) {
      setName((prev) => prev || buyerAccount.fullName);
      setEmail((prev) => prev || buyerAccount.email);
      setPhone((prev) => prev || buyerAccount.phone);
    } else {
      setName((prev) => (prev === buyerAccount.fullName ? '' : prev));
      setEmail((prev) => (prev === buyerAccount.email ? '' : prev));
      setPhone((prev) => (prev === buyerAccount.phone ? '' : prev));
    }
  }, [isBuyerSignedIn, buyerAccount]);

  const validateField = (field: keyof FieldErrors, value: string, activeType = requestType): string | undefined => {
    if (field === 'name' && !value.trim()) {
      return 'Please enter your full name.';
    }
    if (field === 'email') {
      if (!value.trim()) return 'Please enter an email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Please enter a valid email address (for example, name@domain.com).';
      }
    }
    if (field === 'phone' && !isValidOptionalPhone(value)) {
      return 'Please enter a valid phone number (7–15 digits) or leave it blank.';
    }
    if (field === 'requestedDate' && activeType === 'Showing Request') {
      if (!value.trim()) {
        return 'Please choose a preferred showing date.';
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
        return 'Please pick a valid calendar date.';
      }
      if (value.trim() < todayIso) {
        return 'Please choose today or a future date.';
      }
    }
    if (field === 'message' && value.trim().length < 10) {
      return 'Please share a brief note (at least 10 characters) so an advisor can prepare.';
    }
    return undefined;
  };

  const handleBlur = (field: keyof FieldErrors, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    const nextErrors: FieldErrors = {
      name: validateField('name', name),
      email: validateField('email', email),
      phone: validateField('phone', phone),
      requestedDate: validateField('requestedDate', requestedDate),
      message: validateField('message', message),
    };

    setErrors(nextErrors);
    setTouched({ name: true, email: true, phone: true, requestedDate: true, message: true });

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneRef.current?.focus();
      return;
    }
    if (nextErrors.requestedDate) {
      dateRef.current?.focus();
      return;
    }
    if (nextErrors.message) {
      messageRef.current?.focus();
      return;
    }

    if (simulateFailure) {
      setSubmitError(
        'Simulated delivery interruption: your request was not logged. Uncheck the failure simulation toggle below and retry.'
      );
      return;
    }

    setIsSubmitting(true);
    const result = submitLeadOrEnquiry({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      propertyId,
      agentId,
      propertyTitle,
      type: requestType,
      requestedDate:
        requestType === 'Showing Request'
          ? `${requestedDate} · ${requestedWindow}`
          : undefined,
      message: message.trim(),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        'A matching request for this listing and message was already submitted in this session. Update your note or review your history.'
      );
      return;
    }

    setSubmitted(true);
    onSuccess?.();
  };

  if (submitted) {
    return (
      <div ref={successRef} tabIndex={-1} className="alert alert--success" role="status" aria-live="polite">
        <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
            {requestType} recorded in demonstration workspace
          </strong>
          <p style={{ marginBottom: '0.75rem' }}>
            Thank you, {name}. This is a demo: your request is kept in this browser only, and no email is sent.{' '}
            {isBuyerSignedIn
              ? 'You can follow it in your Buyer Portal enquiry history or the Staff Dashboard.'
              : 'You can see it in the Staff Dashboard, or sign in to track requests in a Buyer Portal.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {onDone && (
              <button type="button" className="btn btn--primary btn--sm" onClick={onDone}>
                Done
              </button>
            )}
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setSubmitted(false);
                setSubmitError('');
                setMessage('');
              }}
            >
              Submit another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {allowTypeToggle && (
        <div className="segmented-control" role="group" aria-label="Request type">
          <button
            type="button"
            className="segmented-control__btn"
            aria-pressed={requestType === 'Enquiry'}
            onClick={() => {
              setRequestType('Enquiry');
              setSubmitError('');
            }}
          >
            Property Enquiry
          </button>
          <button
            type="button"
            className="segmented-control__btn"
            aria-pressed={requestType === 'Showing Request'}
            onClick={() => {
              setRequestType('Showing Request');
              setSubmitError('');
            }}
          >
            Request Showing
          </button>
        </div>
      )}

      {submitError && (
        <div className="alert alert--warning" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className={compact ? 'form-stack' : 'form-row form-row--2'}>
        <div className="field">
          <label className="field__label" htmlFor={`${baseId}-name`}>
            Full name <span className="field__required" aria-hidden="true">*</span>
          </label>
          <input
            ref={nameRef}
            id={`${baseId}-name`}
            name="name"
            type="text"
            className="field__input"
            autoComplete="name"
            placeholder="Your full name…"
            value={name}
            aria-invalid={Boolean(touched.name && errors.name)}
            aria-describedby={touched.name && errors.name ? `${baseId}-name-err` : undefined}
            required
            onBlur={() => handleBlur('name', name)}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              setSubmitError('');
              if (errors.name) setErrors((prev) => ({ ...prev, name: validateField('name', val) }));
            }}
          />
          {touched.name && errors.name && (
            <span id={`${baseId}-name-err`} className="field__error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.name}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={`${baseId}-email`}>
            Email address <span className="field__required" aria-hidden="true">*</span>
          </label>
          <input
            ref={emailRef}
            id={`${baseId}-email`}
            name="email"
            type="email"
            className="field__input"
            autoComplete="email"
            spellCheck={false}
            autoCapitalize="none"
            placeholder="name@example.com…"
            value={email}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby={touched.email && errors.email ? `${baseId}-email-err` : undefined}
            required
            onBlur={() => handleBlur('email', email)}
            onChange={(e) => {
              const val = e.target.value;
              setEmail(val);
              setSubmitError('');
              if (errors.email) setErrors((prev) => ({ ...prev, email: validateField('email', val) }));
            }}
          />
          {touched.email && errors.email && (
            <span id={`${baseId}-email-err`} className="field__error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor={`${baseId}-phone`}>
          Phone number (optional)
        </label>
        <input
          ref={phoneRef}
          id={`${baseId}-phone`}
          name="phone"
          type="tel"
          className="field__input"
          autoComplete="tel"
          inputMode="tel"
          placeholder="(518) 555-0140…"
          value={phone}
          aria-invalid={Boolean(touched.phone && errors.phone)}
          aria-describedby={touched.phone && errors.phone ? `${baseId}-phone-err` : undefined}
          onBlur={() => handleBlur('phone', phone)}
          onChange={(e) => {
            const val = e.target.value;
            setPhone(val);
            if (errors.phone) setErrors((prev) => ({ ...prev, phone: validateField('phone', val) }));
          }}
        />
        {touched.phone && errors.phone && (
          <span id={`${baseId}-phone-err`} className="field__error" role="alert">
            <AlertCircle size={13} aria-hidden="true" />
            {errors.phone}
          </span>
        )}
      </div>

      {requestType === 'Showing Request' && (
        <div className={compact ? 'form-stack' : 'form-row form-row--2'}>
          <div className="field">
            <label className="field__label" htmlFor={`${baseId}-date`}>
              Preferred date <span className="field__required" aria-hidden="true">*</span>
            </label>
            <input
              ref={dateRef}
              id={`${baseId}-date`}
              name="requestedDate"
              type="date"
              min={todayIso}
              className="field__input"
              value={requestedDate}
              aria-invalid={Boolean(touched.requestedDate && errors.requestedDate)}
              aria-describedby={touched.requestedDate && errors.requestedDate ? `${baseId}-date-err` : undefined}
              required
              onBlur={() => handleBlur('requestedDate', requestedDate)}
              onChange={(e) => {
                const val = e.target.value;
                setRequestedDate(val);
                setSubmitError('');
                if (errors.requestedDate) {
                  setErrors((prev) => ({ ...prev, requestedDate: validateField('requestedDate', val) }));
                }
              }}
            />
            {touched.requestedDate && errors.requestedDate && (
              <span id={`${baseId}-date-err`} className="field__error" role="alert">
                <AlertCircle size={13} aria-hidden="true" />
                {errors.requestedDate}
              </span>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor={`${baseId}-window`}>
              Preferred time window
            </label>
            <select
              id={`${baseId}-window`}
              name="requestedWindow"
              className="field__select"
              value={requestedWindow}
              onChange={(e) => setRequestedWindow(e.target.value)}
            >
              {TIME_WINDOWS.map((win) => (
                <option key={win} value={win}>
                  {win}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="field">
        <label className="field__label" htmlFor={`${baseId}-message`}>
          Questions or notes <span className="field__required" aria-hidden="true">*</span>
        </label>
        <textarea
          ref={messageRef}
          id={`${baseId}-message`}
          name="message"
          className="field__textarea"
          placeholder="Share timeline, financing readiness, or specific questions about the property…"
          value={message}
          aria-invalid={Boolean(touched.message && errors.message)}
          aria-describedby={touched.message && errors.message ? `${baseId}-msg-err` : undefined}
          required
          onBlur={() => handleBlur('message', message)}
          onChange={(e) => {
            const val = e.target.value;
            setMessage(val);
            setSubmitError('');
            if (errors.message) setErrors((prev) => ({ ...prev, message: validateField('message', val) }));
          }}
        />
        {touched.message && errors.message && (
          <span id={`${baseId}-msg-err`} className="field__error" role="alert">
            <AlertCircle size={13} aria-hidden="true" />
            {errors.message}
          </span>
        )}
      </div>

      <label className="checkbox-row" style={{ minHeight: '28px', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
        <input
          type="checkbox"
          checked={simulateFailure}
          onChange={(e) => {
            setSimulateFailure(e.target.checked);
            if (!e.target.checked) setSubmitError('');
          }}
        />
        <span>Simulate submission failure (demo error-state test)</span>
      </label>

      <button type="submit" className="btn btn--primary btn--full" disabled={isSubmitting}>
        {requestType === 'Showing Request' ? 'Request Private Showing (Demo)' : 'Send Enquiry to Advisor (Demo)'}
      </button>

      <p className="field__hint">
        Demonstration prototype: submissions update local demo records only; no external email is sent.
      </p>
    </form>
  );
}
