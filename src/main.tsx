import { StrictMode, useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './world/world.css';
import { sqlStatus, startSql } from './engines/sql.ts';
import { lessons, loadLessons } from './lessons.ts';
import { PLACES, PlacesBar } from './components/TopBar.tsx';
import { moveTo } from './world/move.ts';
import { CatchupScreen } from './screens/Catchup.tsx';
import { CurriculumScreen } from './screens/Curriculum.tsx';
import { NotesScreen } from './screens/Notes.tsx';
import { PlaygroundScreen } from './screens/Playground.tsx';
import { ProgressScreen } from './screens/Progress.tsx';
import { SessionScreen } from './screens/Session.tsx';
import { TodayScreen } from './screens/Today.tsx';
import { loadProgress, saveFailed, useProgress } from './store.ts';

const route = () => location.hash.replace(/^#\//, '') || 'today';

function App() {
  const [path, setPath] = useState(route);
  const { settings } = useProgress();
  const sql = useSyncExternalStore(sqlStatus.subscribe, sqlStatus.get);
  useEffect(() => { const f = () => { const to = route(); moveTo(() => { setPath(to); scrollTo(0, 0); }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (settings.theme === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = settings.theme; }, [settings.theme]);
  const [screen, arg] = path.split('/');
  // The desk, a case and a catch-up day have their own frame.
  const bar = PLACES.some(([id]) => id === screen) || (screen === 'session' && !lessons.has(Number(arg)));
  return <>
    {bar && <PlacesBar here={screen} />}
    {saveFailed && <div className="panel bad strip">This browser is not letting the app save. Export a backup from the Progress screen before you close it.</div>}
    {sql === 'failed' && <div className="panel bad strip">The SQL engine could not start. Check that the whole folder was unzipped, then refresh. The app needs a recent Chrome or Edge.</div>}
    {screen === 'session' ? <SessionScreen id={Number(arg)} /> : screen === 'catchup' ? <CatchupScreen key={arg} n={Number(arg)} /> : screen === 'curriculum' ? <CurriculumScreen /> : screen === 'playground' ? <PlaygroundScreen />
      : screen === 'progress' ? <ProgressScreen /> : screen === 'notes' ? <NotesScreen /> : <TodayScreen />}
  </>;
}

const root = createRoot(document.getElementById('root')!);
loadProgress();
loadLessons().then(() => {
  root.render(<StrictMode><App /></StrictMode>);
  startSql().catch(() => {}); // start early so the first query is quick
}, (e) => root.render(<main className="page"><h1>The app could not start</h1><p>{String(e.message ?? e)}</p></main>));

// Lets the automated tests run every lesson answer through the same code the screens use.
import { checkAnswer, runCode } from './run.ts';
import { lessonErrors, curriculum, exercisesOf, pickWarmup } from './lessons.ts';
import { getState } from './store.ts';
import { visualQueries } from './visuals/Visual.tsx';
import { runPython } from './engines/python.ts';
import { runSql } from './engines/sql.ts';
import { ISSUES } from './data/issues.ts';
Object.assign(window, { __tests: { checkAnswer, runSql, runPython, runCode, pickWarmup, getState, lessons, lessonErrors, curriculum: () => curriculum, exercisesOf, visualQueries, ISSUES } });
