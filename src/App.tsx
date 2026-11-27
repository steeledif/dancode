import { useStore, type View } from "./store";
import Editorial from "./components/Editorial";
import Library from "./components/Library";
import LecturePage from "./components/LecturePage";
import Classroom from "./components/Classroom";
import Folios from "./components/Folios";
import NotebookPage from "./components/NotebookPage";

const NAV: [string, View][] = [["Home", "home"], ["The Classroom", "classroom"], ["Open Folios", "folios"]];

export default function App() {
  const st = useStore();
  const { s, set, go } = st;
  const v = s.view;

  return (
    <div className="app">
      <header className="top">
        <div className="top-in">
          <button className="brand" onClick={() => { set({ homeTab: "editorial" }); go("home"); }}>BEST IN CLASS</button>
          <nav className="nav" aria-label="Main">
            {NAV.map(([label, k]) => {
              const on = v === k || (k === "home" && v === "lecture");
              return <button key={k} className={on ? "on" : ""} aria-current={on ? "page" : undefined} onClick={() => go(k)}>{label}</button>;
            })}
          </nav>
          <button className={"nb-nav" + (v === "notebook" ? " on" : "")} onClick={() => go("notebook")}>My Notebook</button>
        </div>
      </header>

      {v === "home" && (
        <>
          <div className="tabs-row">
            <div className="tabs-in" role="tablist">
              {([["This Month’s Editorial", "editorial"], ["The Living Library", "library"]] as const).map(([label, k]) => (
                <button key={k} role="tab" aria-selected={s.homeTab === k} className={s.homeTab === k ? "on" : ""} onClick={() => set({ homeTab: k })}>{label}</button>
              ))}
            </div>
          </div>
          {s.homeTab === "editorial" ? <Editorial st={st} /> : <Library st={st} />}
        </>
      )}
      {v === "lecture" && <LecturePage st={st} />}
      {v === "classroom" && <Classroom st={st} />}
      {v === "folios" && <Folios st={st} />}
      {v === "notebook" && <NotebookPage st={st} />}

      <footer className="foot">Effort over attention. · Best in Class</footer>
    </div>
  );
}
