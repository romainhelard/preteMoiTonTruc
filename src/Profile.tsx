import { useId, useState } from "react";
import type { FormEvent } from "react";
import { RefreshCcw, Save, ShieldCheck } from "lucide-react";
import type { Profile as ProfileType } from "./model";
import { weekdays } from "./model";
import type { Run } from "./store";
import { useAction } from "./useAction";
import { Avatar, ErrorMessage, Modal } from "./components/UI";

export default function Profile({
  profile,
  run,
  onReset,
}: {
  profile: ProfileType;
  run: Run;
  onReset: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [site, setSite] = useState(profile.site);
  const [department, setDepartment] = useState(profile.department);
  const [days, setDays] = useState(profile.days);
  const [confirm, setConfirm] = useState(false);
  const [resetError, setResetError] = useState("");
  const { error, act } = useAction(run);
  const id = useId();
  function submit(e: FormEvent) {
    e.preventDefault();
    act(
      { type: "profile", name, site, department, days },
      "Profil et jours de présence enregistrés.",
    );
  }
  function reset() {
    try {
      onReset();
      setConfirm(false);
    } catch (cause) {
      setResetError((cause as Error).message);
    }
  }
  return (
    <>
      <div className='page-heading'>
        <div>
          <h1 id='content' tabIndex={-1}>
            Mon profil
          </h1>
          <p>Quelques infos pour se retrouver plus facilement.</p>
        </div>
      </div>
      <div className='profile-layout'>
        <section className='panel profile-panel'>
          <div className='profile-intro'>
            <Avatar profile={profile} />
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.department}</p>
            </div>
          </div>
          <form className='stack' onSubmit={submit}>
            <label htmlFor={`${id}-name`}>
              Nom complet *
              <input
                id={`${id}-name`}
                autoComplete='name'
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label htmlFor={`${id}-site`}>
              Site de travail *
              <input
                id={`${id}-site`}
                required
                maxLength={100}
                list={`${id}-sites`}
                value={site}
                onChange={(e) => setSite(e.target.value)}
              />
              <datalist id={`${id}-sites`}>
                <option>Paris · République</option>
                <option>Lyon · Part-Dieu</option>
              </datalist>
            </label>
            <label htmlFor={`${id}-department`}>
              Service *
              <input
                id={`${id}-department`}
                autoComplete='organization-title'
                required
                maxLength={100}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </label>
            <fieldset>
              <legend>Mes jours habituels au bureau</legend>
              <p className='hint'>
                Les autres jours ouvrés sont considérés comme du télétravail.
              </p>
              <div className='weekday-options'>
                {weekdays.map((day, i) => (
                  <label
                    key={day}
                    className={days.includes(i) ? "chosen" : ""}
                    htmlFor={`${id}-day-${i}`}
                  >
                    <input
                      id={`${id}-day-${i}`}
                      type='checkbox'
                      checked={days.includes(i)}
                      onChange={(e) =>
                        setDays(
                          e.target.checked
                            ? [...days, i]
                            : days.filter((d) => d !== i),
                        )
                      }
                    />
                    {day}
                  </label>
                ))}
              </div>
            </fieldset>
            <ErrorMessage message={error} />
            <button type='submit' className='button primary fit'>
              <Save size={16} />
              Enregistrer mon profil
            </button>
          </form>
        </section>
        <aside>
          <div className='presence'>
            <ShieldCheck size={24} />
            <h2>Un terrain de jeu entre collègues</h2>
            <p>
              Cette version de démonstration conserve les données dans ce
              navigateur. Changez de profil dans l’en-tête pour essayer le
              parcours des deux côtés.
            </p>
            <p>
              Il n’y a pas de connexion réelle ni de partage des données entre
              appareils.
            </p>
          </div>
          <div className='reset-panel'>
            <h2>Repartir de zéro</h2>
            <p>
              Retrouvez les quatre collègues, les annonces et les échanges
              d’exemple. Vos modifications seront effacées.
            </p>
            <button
              className='button secondary'
              onClick={() => setConfirm(true)}
            >
              <RefreshCcw size={16} />
              Réinitialiser la démonstration
            </button>
          </div>
        </aside>
      </div>
      {confirm && (
        <Modal
          title='Réinitialiser la démonstration ?'
          onClose={() => setConfirm(false)}
        >
          <p>
            Les annonces, profils, demandes et messages que vous avez modifiés
            seront remplacés par les exemples de départ.
          </p>
          <ErrorMessage message={resetError} />
          <div className='dialog-actions'>
            <button
              className='button secondary'
              data-autofocus
              onClick={() => setConfirm(false)}
            >
              Conserver mes données
            </button>
            <button className='button danger' onClick={reset}>
              Réinitialiser les données
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
