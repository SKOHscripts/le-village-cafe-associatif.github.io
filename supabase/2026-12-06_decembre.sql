/* tsqllint-disable */
-- Ce script est du PostgreSQL. Codacy analyse les .sql avec tsqllint, qui
-- attend du T-SQL et réclame des directives SQL Server invalides ici.

-- Le Village — décembre 2026
--
-- 1. Les quatre évènements du programme de décembre.
-- 2. La fermeture de fin d'année (23 décembre → 2 janvier inclus) :
--    notification dans la cloche jusqu'à la réouverture.
--
-- À coller dans Supabase → SQL Editor → Run. Le script est idempotent :
-- les `where not exists` évitent les doublons.

-- ── Programme de décembre 2026 ──────────────────────────────────────────────
insert into public.evenements
  (type, titre, titre_en, date, heure_debut, heure_fin, lieu, lieu_en,
   description, description_en, notice, notice_en, visible)
select v.*
from (values
  ('evenement',
   'Goûter des familles',
   'Family tea time',
   date '2026-12-05', time '11:00', time '14:00',
   'Le Village, 8 rue Chalumeaux, Lyon 8e',
   'Le Village, 8 rue Chalumeaux, Lyon 8th district',
   'Atelier création de lumignons et de bouteilles sensorielles : un moment créatif et partagé entre familles du quartier, pour préparer les fêtes.',
   'Workshop making candle jars and sensory bottles: a creative time shared by families in the neighbourhood, to get ready for the holidays.',
   null, null, true),
  ('evenement',
   'Vin chaud au Village',
   'Mulled wine at Le Village',
   date '2026-12-11', null::time, null::time,
   'Le Village, 8 rue Chalumeaux, Lyon 8e',
   'Le Village, 8 rue Chalumeaux, Lyon 8th district',
   'Cannelle, orange et badiane : le vin chaud est servi au Village ! Venez le partager entre voisins. Deuxième service le vendredi 18 décembre.',
   'Cinnamon, orange and star anise: mulled wine is served at Le Village! Come and share it with your neighbours. Second round on Friday 18 December.',
   null, null, true),
  ('evenement',
   'Vin chaud au Village',
   'Mulled wine at Le Village',
   date '2026-12-18', null::time, null::time,
   'Le Village, 8 rue Chalumeaux, Lyon 8e',
   'Le Village, 8 rue Chalumeaux, Lyon 8th district',
   'Cannelle, orange et badiane : le vin chaud est de retour au Village ! Venez le partager entre voisins avant les fêtes.',
   'Cinnamon, orange and star anise: mulled wine is back at Le Village! Come and share it with your neighbours before the holidays.',
   null, null, true),
  ('evenement',
   'Visite du Père Noël',
   'Father Christmas visits',
   date '2026-12-20', null::time, null::time,
   'Le Village, 8 rue Chalumeaux, Lyon 8e',
   'Le Village, 8 rue Chalumeaux, Lyon 8th district',
   'Le Père Noël fait escale au Village ! Petits et grands sont attendus pour le rencontrer.',
   'Father Christmas stops by Le Village! Children and grown-ups alike are welcome to meet him.',
   '⚠️ Le Village sera ensuite fermé du mercredi 23 décembre au samedi 2 janvier inclus.',
   '⚠️ Le Village will then be closed from Wednesday 23 December to Saturday 2 January inclusive.',
   true)
) as v (type, titre, titre_en, date, heure_debut, heure_fin, lieu, lieu_en,
        description, description_en, notice, notice_en, visible)
where not exists (
  select 1 from public.evenements e
  where e.titre = v.titre and e.date = v.date
);

-- ── Fermeture de fin d'année ────────────────────────────────────────────────
-- Visible dans la cloche du 6 décembre jusqu'au 2 janvier inclus.
insert into public.evenements
  (type, titre, titre_en, resume, resume_en, description, description_en,
   icone, notif_debut, notif_jours, visible)
select
  'info',
  'Fermeture du 23 décembre au 2 janvier',
  'Closed from 23 December to 2 January',
  'Le Village sera fermé du mercredi 23 décembre au samedi 2 janvier inclus.',
  'Le Village will be closed from Wednesday 23 December to Saturday 2 January inclusive.',
  'Le Village fait une pause pour les fêtes : le café sera fermé du mercredi 23 décembre au samedi 2 janvier inclus.

Réouverture le dimanche 3 janvier, de 10h à 13h. Belles fêtes à toutes et à tous !',
  'Le Village is taking a holiday break: the café will be closed from Wednesday 23 December to Saturday 2 January inclusive.

We reopen on Sunday 3 January, 10am – 1pm. Happy holidays to everyone!',
  'alerte',
  timestamptz '2026-12-06 00:00:00+01',
  28,
  true
where not exists (
  select 1 from public.evenements
  where type = 'info' and titre = 'Fermeture du 23 décembre au 2 janvier'
);
