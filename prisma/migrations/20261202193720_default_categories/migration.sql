-- Categoriile de bază: tipurile de documente de presă literară.
-- Rulează automat la fiecare mediu (local și producție) prin `prisma migrate deploy`.
-- Dacă o categorie există deja (același slug), i se actualizează doar numele.
INSERT INTO "Category" ("id", "name", "slug", "description", "position", "createdAt") VALUES
  (gen_random_uuid()::text, 'Editorial', 'editorial', 'Opinia redacției despre viața literară.', 0, NOW()),
  (gen_random_uuid()::text, 'Cronică', 'cronica', 'Cronici literare ale cărților recent apărute.', 1, NOW()),
  (gen_random_uuid()::text, 'Recenzie', 'recenzie', 'Prezentări critice ale unor volume.', 2, NOW()),
  (gen_random_uuid()::text, 'Eseu', 'eseu', 'Reflecții libere despre literatură și cultură.', 3, NOW()),
  (gen_random_uuid()::text, 'Note de lectură', 'note-de-lectura', 'Însemnări scurte despre cărți citite.', 4, NOW()),
  (gen_random_uuid()::text, 'Semnalări de apariții editoriale', 'semnalari-editoriale', 'Semnalări ale aparițiilor editoriale recente.', 5, NOW()),
  (gen_random_uuid()::text, 'Proză scurtă', 'proza-scurta', 'Povestiri și schițe.', 6, NOW()),
  (gen_random_uuid()::text, 'Poezie', 'poezie', 'Poeme și cicluri de poeme.', 7, NOW()),
  (gen_random_uuid()::text, 'Interviu', 'interviu', 'Dialoguri cu scriitori și oameni de cultură.', 8, NOW()),
  (gen_random_uuid()::text, 'Evocare', 'evocare', 'Portrete și amintiri despre scriitori.', 9, NOW()),
  (gen_random_uuid()::text, 'Cronica unui eveniment cultural-artistic', 'cronica-evenimentelor', 'Lansări de carte, festivaluri, expoziții, spectacole.', 10, NOW()),
  (gen_random_uuid()::text, 'Altele', 'altele', 'Texte care nu se încadrează în celelalte categorii.', 11, NOW())
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name";
