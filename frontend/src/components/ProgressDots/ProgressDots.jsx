import './ProgressDots.css';

/** One dot per date: green or red once answered, highlighted for the current one. */
export default function ProgressDots({ total, results }) {
  return (
    <ol className="progress-dots" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        let state = 'todo';
        if (i < results.length) state = results[i] ? 'right' : 'wrong';
        else if (i === results.length) state = 'current';
        return <li key={i} className={state} />;
      })}
    </ol>
  );
}
