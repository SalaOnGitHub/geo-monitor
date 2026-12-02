# GEO Monitor

Interne, deutschsprachige Sichtbarkeitsanalyse für Österreich. GitHub Pages hostet die Web-App. Ein eigenes Supabase-Projekt hält Teamdaten, Belege und Berichte. Vor dem Anschluss zeigt die Oberfläche das öffentliche Fragenpanel und den Status des Datenaufbaus.

## Lokal starten

Node.js 24 verwenden. `npm ci`, `npm test` und `npm run dev` starten die Entwicklung. `npm run build` erzeugt das veröffentlichbare Verzeichnis `dist/`. Das Frontend benötigt nur die Projekt-URL und den veröffentlichbaren Supabase-Schlüssel aus `.env.example`.

## Produktivsystem einrichten

1. Im Repository `SalaOnGitHub/geo-monitor` unter Settings → Pages „GitHub Actions“ wählen. Als Repository **Variables** `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY` setzen. Der Workflow auf `main` testet und baut die Site für `https://salaongithub.github.io/geo-monitor/`. Nach einer Änderung der Variablen den Pages-Workflow erneut starten.
2. Ein dediziertes Supabase-Free-Projekt anlegen. Mit der Supabase CLI anmelden, `supabase link --project-ref <ref>`, `supabase db push` und `supabase functions deploy monitor` ausführen. Die Migrationen legen die Datenbank, das 24-Fragen-Panel und den Wiener Zeitplan an.
3. In Authentication die oben genannte Pages-Adresse als Site URL setzen und öffentliche Registrierungen deaktivieren. Teamkonten im Dashboard erstellen oder einladen. Für kennwortlose Anmeldung im Template „Magic Link“ den Einmalcode `{{ .Token }}` anzeigen. Einen verifizierten SMTP-Absender konfigurieren, damit externe Teamadressen Codes erhalten. Ein Mitglied mit seiner tatsächlichen Benutzer-ID zuordnen, etwa per `insert into public.members(user_id,role) values ('<UUID>', 'editor');`. Zulässige Rollen sind `reader` und `editor`.
4. Als Edge Function Secrets `SERPKITE_API_KEY`, `APIFY_TOKEN`, `RESEND_API_KEY`, `REPORT_FROM`, `REPORT_RECIPIENTS` und `CRON_SECRET` setzen. Für die Anbieter eigene kostenlose Konten ohne automatische Aufladung nutzen. `REPORT_FROM` muss aus einer bei Resend verifizierten Domain stammen. `REPORT_RECIPIENTS` enthält den freigegebenen Teamverteiler. Der Cron-Schlüssel ist ein zufällig erzeugtes Geheimnis mit mindestens 32 Byte.
5. In Supabase Vault die Werte `geo_monitor_project_url` (HTTPS-Adresse des Projekts) und `geo_monitor_cron_secret` (identisch mit `CRON_SECRET`) hinterlegen. Ab dann aktiviert sich der eingeplante Abruf. Geheimnisse gehören ausschließlich in die jeweiligen serverseitigen Secret-Verwaltungen.
6. Den ersten Tageslauf an der Datenbank, einem geöffneten Beleg und dem Eingang beim Teamverteiler verifizieren. Für einen kontrollierten Funktionstest ruft ein berechtigter Operator die Edge Function aus einer geschützten Umgebung per POST mit dem Cron-Bearer und `{"action":"measure"}` auf. Ein Abruf bearbeitet bis zu vier offene Aufgaben des aktuellen Wiener Tages. Nach einer behobenen Störung nimmt `{"action":"retry-gaps"}` offene Lücken vor dem Tagesabschluss erneut auf. `{"action":"report"}` schließt den Tageslauf ab und versendet den Tagesbericht an den eingerichteten Verteiler.

## Messung und Betrieb

Vier Gruppen enthalten je drei Internet- und drei Mobilfunkfragen. Um 06:15 Uhr beginnt die Bearbeitung von 24 Beobachtungen. Supabase Cron prüft minütlich auf offene Arbeit. Begrenzte Wiederholungen und atomare Reservierungen schützen das Gratisbudget. Um 07:30 Uhr friert die App den Tagesbericht ein. Ein Mailfehler lässt das Archiv verfügbar. Der Versand wird bis 08:30 Uhr mit demselben Idempotenzschlüssel wiederholt. Ein als „versendet“ gespeicherter Bericht wurde vom Versanddienst angenommen. Der Posteingang wird bei der Pilotabnahme separat geprüft.

SerpKite liefert Google, Bing und die Gemini-Gastansicht. Die App prüft Dienst, Land, Sprache und Cache-Status. Pro Frage sind 1 + 1 + 3 Credits geplant. Apifys Actor `unseenuser/ai-answer-extractor` liefert die webgestützte Perplexity-Sonar-API für AT. Sein Ereignispreis beträgt zum Implementierungszeitpunkt 0,012 USD je Antwort. Der Abruf begrenzt sich auf 0,02 USD je Versuch innerhalb des Gratisguthabens. Die Dienste und Modellversionen stehen am Beleg. Gespeichert werden auch bedingte Empfehlungen, zitierte Eigentümerdomains, organische Ränge und separat beobachtete Google AI Overviews.

Sichtbarkeit ist der Anteil erfolgreicher Beobachtungen mit Markennennung (KI) bzw. eigener Domain in den ersten zehn organischen Ergebnissen (Suche). Die Filter erlauben eine getrennte Auswertung. Ein fehlender Messwert mindert die Abdeckung. Fehlt Drei in zwei aufeinanderfolgenden Messungen derselben Frage, während A1 oder Magenta empfohlen wird oder organisch in den Top 10 liegt, erscheint der Hinweis „Handlungsbedarf“. Maßnahmen vergleichen paarweise dieselbe Frageversion, denselben Dienst und dieselbe bekannte Modellkennung 16 Tage vor und nach Veröffentlichung. Erst ab 80 Prozent auswertbaren Paaren erscheint die Veränderung in Prozentpunkten.

Die Messwerte in Supabase sind durch Row Level Security zugriffsgeschützt. Der Browser erhält einen öffentlichen Supabase-Schlüssel. Kontingentreservierungen, Dienstschlüssel und Mailadressen sind nur serverseitig verfügbar. Die Kartenkontur stammt aus Natural Earth (Public Domain).

[SerpKite-Preise](https://serpkite.com/pricing) · [Perplexity-Actor und Datenformat](https://apify.com/unseenuser/ai-answer-extractor) · [Apify-Kontingente](https://apify.com/pricing) · [Supabase Cron](https://supabase.com/docs/guides/functions/schedule-functions) · [Resend-Idempotenz](https://resend.com/docs/dashboard/emails/idempotency-keys)
