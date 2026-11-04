import { useState, type FormEvent } from 'react';
import { Button, Form } from 'react-bootstrap';
import { MAX_DISTANCE, type DistanceFilter as Filter } from '../entities/seaRoute';

interface Props { value: Filter; onApply: (filter: Filter) => void }

export function DistanceFilter({ value, onApply }: Props) {
  const [draft, setDraft] = useState(value);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(draft);
  }
  return <Form className="range-filter" onSubmit={submit}>
    <div className="range-area">
      <div className="range-heading"><span>от {draft.min}</span><span>до {draft.max} мор. миль</span></div>
      <div className="double-range">
        <Form.Range className="range-input range-min" aria-label="Минимальное расстояние"
          name="min_distance_nautical_miles" min={0} max={MAX_DISTANCE} step={100} value={draft.min}
          onChange={event => setDraft({ ...draft, min: Math.min(Number(event.target.value), draft.max) })} />
        <Form.Range className="range-input range-max" aria-label="Максимальное расстояние"
          name="max_distance_nautical_miles" min={0} max={MAX_DISTANCE} step={100} value={draft.max}
          onChange={event => setDraft({ ...draft, max: Math.max(Number(event.target.value), draft.min) })} />
      </div>
    </div>
    <Button className="filter-button" type="submit">найти</Button>
  </Form>;
}
