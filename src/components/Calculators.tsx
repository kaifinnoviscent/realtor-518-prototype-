import { useState } from 'react';
import { formatPrice } from '../utils/format';

/** Parses a user-entered number; blank or invalid input counts as 0. */
function num(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function NumberField({
  id,
  label,
  value,
  onChange,
  hint,
  step = 1,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  step?: number;
}) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        className="field__input"
        value={value}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}

export function MortgageCalculator() {
  const [price, setPrice] = useState('');
  const [down, setDown] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('30');

  const loan = Math.max(0, num(price) - num(down));
  const months = num(years) * 12;
  const monthlyRate = num(rate) / 100 / 12;
  const ready = num(price) > 0 && num(rate) > 0 && months > 0 && num(down) <= num(price);
  const monthly = ready ? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)) : 0;

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="form-stack">
        <div className="form-row form-row--2">
          <NumberField id="calc-price" label="Home price ($)" value={price} onChange={setPrice} step={1000} />
          <NumberField id="calc-down" label="Down payment ($)" value={down} onChange={setDown} step={1000} />
        </div>
        <div className="form-row form-row--2">
          <NumberField
            id="calc-rate"
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            step={0.125}
            hint="Use the rate your lender quotes."
          />
          <NumberField id="calc-years" label="Loan length (years)" value={years} onChange={setYears} />
        </div>
      </div>

      <div className="calc-result" role="status">
        {ready ? (
          <>
            <span>Estimated monthly loan payment</span>
            <strong className="calc-result__value">{formatPrice(monthly)}</strong>
            <p>
              For a {formatPrice(loan)} loan. Property tax, home insurance and any association fees are
              extra. This is an estimate, not a loan offer.
            </p>
          </>
        ) : (
          <p>
            {num(down) > num(price) && num(price) > 0
              ? 'The down payment is larger than the home price.'
              : 'Enter a home price and interest rate to see the estimated monthly payment.'}
          </p>
        )}
      </div>
    </div>
  );
}

export function SellerProceedsCalculator() {
  const [price, setPrice] = useState('');
  const [payoff, setPayoff] = useState('');
  const [commission, setCommission] = useState('');
  const [costs, setCosts] = useState('');

  const fee = num(price) * (num(commission) / 100);
  const proceeds = num(price) - num(payoff) - fee - num(costs);
  const ready = num(price) > 0;

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="form-stack">
        <div className="form-row form-row--2">
          <NumberField id="net-price" label="Expected sale price ($)" value={price} onChange={setPrice} step={1000} />
          <NumberField id="net-payoff" label="Mortgage still owed ($)" value={payoff} onChange={setPayoff} step={1000} />
        </div>
        <div className="form-row form-row--2">
          <NumberField
            id="net-commission"
            label="Agent commission (%)"
            value={commission}
            onChange={setCommission}
            step={0.25}
            hint="Negotiable. Enter what you agreed."
          />
          <NumberField
            id="net-costs"
            label="Other selling costs ($)"
            value={costs}
            onChange={setCosts}
            step={500}
            hint="Attorney, taxes, repairs."
          />
        </div>
      </div>

      <div className="calc-result" role="status">
        {ready ? (
          <>
            <span>{proceeds >= 0 ? 'Estimated amount you keep' : 'Estimated shortfall'}</span>
            <strong className="calc-result__value">{formatPrice(Math.abs(proceeds))}</strong>
            <p>
              {formatPrice(num(price))} sale − {formatPrice(num(payoff))} mortgage − {formatPrice(fee)}{' '}
              commission − {formatPrice(num(costs))} other costs. An estimate only; your attorney
              prepares the final figures.
            </p>
          </>
        ) : (
          <p>Enter an expected sale price to see roughly what you would keep after costs.</p>
        )}
      </div>
    </div>
  );
}
