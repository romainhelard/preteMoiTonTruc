import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  MessageCircle,
} from "lucide-react";
import { dateLabel, overdue } from "./model";
import type { Database } from "./model";
import type { Run } from "./store";
import { Avatar, Empty, StatusBadge } from "./components/UI";
import ExchangeDetail from "./ExchangeDetail";

export default function Exchanges({
  db,
  actor,
  run,
  onOpen,
}: {
  db: Database;
  actor: string;
  run: Run;
  onOpen: (id: string) => void;
}) {
  const [tab, setTab] = useState<"sent" | "received">("sent");
  const [selectedId, setSelectedId] = useState("");
  const sent = db.exchanges.filter((e) => e.borrowerId === actor);
  const received = db.exchanges.filter(
    (e) => db.listings.find((l) => l.id === e.listingId)?.ownerId === actor,
  );
  const all = tab === "sent" ? sent : received;
  const selected = all.find((e) => e.id === selectedId) ?? all[0];
  const late = [...sent, ...received].filter(overdue).length;
  return (
    <>
      <div className='page-heading'>
        <div>
          <h1 id='content' tabIndex={-1}>
            Mes échanges
          </h1>
          <p>Un message, une remise, et le tour est joué.</p>
        </div>
        {late > 0 && (
          <span className='badge late-badge'>
            <Clock size={15} />
            {late} retour{late > 1 ? "s" : ""} en retard
          </span>
        )}
      </div>
      <div className='segmented' aria-label='Sens des demandes'>
        <button
          aria-pressed={tab === "sent"}
          className={tab === "sent" ? "selected" : ""}
          onClick={() => setTab("sent")}
        >
          <ArrowUpRight size={17} />
          Mes demandes <span>{sent.length}</span>
        </button>
        <button
          aria-pressed={tab === "received"}
          className={tab === "received" ? "selected" : ""}
          onClick={() => setTab("received")}
        >
          <ArrowDownLeft size={17} />
          Demandes reçues <span>{received.length}</span>
        </button>
      </div>
      {!selected ? (
        <Empty
          title={
            tab === "sent"
              ? "Votre prochain échange commence ici"
              : "Pas encore de demande reçue"
          }
        >
          {tab === "sent"
            ? "Explorez le catalogue et demandez un objet à un collègue."
            : "Publiez une annonce pour partager ce qui peut servir à vos collègues."}
        </Empty>
      ) : (
        <div className='exchanges-layout'>
          <aside className='exchange-list' aria-label='Choisir un échange'>
            {all.map((e) => {
              const listing = db.listings.find((l) => l.id === e.listingId)!;
              const other = db.profiles.find(
                (p) =>
                  p.id === (tab === "sent" ? listing.ownerId : e.borrowerId),
              )!;
              return (
                <button
                  key={e.id}
                  className={`exchange-list-item ${selected.id === e.id ? "selected" : ""}`}
                  aria-pressed={selected.id === e.id}
                  onClick={() => setSelectedId(e.id)}
                >
                  <div className='exchange-list-person'>
                    <Avatar profile={other} small />
                    <span>{other.name}</span>
                    <MessageCircle size={15} />
                  </div>
                  <strong>{listing.title}</strong>
                  <span className='exchange-list-date'>
                    {dateLabel(e.start)}
                  </span>
                  <div>
                    <StatusBadge status={e.status} />
                    {overdue(e) && (
                      <span className='late-text'>Retour en retard</span>
                    )}
                  </div>
                </button>
              );
            })}
          </aside>
          <ExchangeDetail
            key={selected.id}
            db={db}
            actor={actor}
            exchange={selected}
            listing={db.listings.find((l) => l.id === selected.listingId)!}
            run={run}
            onOpen={() => onOpen(selected.listingId)}
          />
        </div>
      )}
    </>
  );
}
